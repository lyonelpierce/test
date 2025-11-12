import { PrismaClient } from "../generated/prisma";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

// Function to convert table data to HTML
function convertTableToHTML(tableData: TableData): string {
  const { grid, num_rows, num_cols } = tableData;
  
  let html = '<table border="1" cellpadding="4" cellspacing="0">';
  
  for (let rowIdx = 0; rowIdx < num_rows; rowIdx++) {
    html += '<tr>';
    
    for (let colIdx = 0; colIdx < num_cols; colIdx++) {
      const cell = grid[rowIdx][colIdx];
      if (cell) {
        const tagName = cell.column_header || cell.row_header ? 'th' : 'td';
        let cellHtml = `<${tagName}`;
        
        if (cell.row_span > 1) {
          cellHtml += ` rowspan="${cell.row_span}"`;
        }
        if (cell.col_span > 1) {
          cellHtml += ` colspan="${cell.col_span}"`;
        }
        
        cellHtml += `>${cell.text}</${tagName}>`;
        html += cellHtml;
      }
    }
    
    html += '</tr>';
  }
  
  html += '</table>';
  return html;
}

// Function to convert text data to HTML based on label and level
function convertTextToHTML(textData: TextData): string {
  const { label, text, level } = textData;
  
  switch (label) {
    case 'section_header':
      const headerLevel = level || 1;
      return `<h${headerLevel}>${text}</h${headerLevel}>`;
    case 'list_item':
      return `<li>${text}</li>`;
    case 'text':
    default:
      return `<p>${text}</p>`;
  }
}

// Function to generate HTML content for a page
function generatePageHTML(pageNumber: number, texts: TextData[]): string {
  // Filter texts for this page and sort by position
  const pageTexts = texts
    .filter(text => text.prov.some(p => p.page_no === pageNumber))
    .sort((a, b) => {
      // Sort by top position (bbox.t) in descending order (top of page first)
      const aBbox = a.prov.find(p => p.page_no === pageNumber)?.bbox;
      const bBbox = b.prov.find(p => p.page_no === pageNumber)?.bbox;
      if (!aBbox || !bBbox) return 0;
      return bBbox.t - aBbox.t;
    });

  let html = `<div class="page" data-page="${pageNumber}">`;
  
  // Group list items together
  let inList = false;
  
  for (const textData of pageTexts) {
    if (textData.label === 'list_item') {
      if (!inList) {
        html += '<ul>';
        inList = true;
      }
      html += convertTextToHTML(textData);
    } else {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      html += convertTextToHTML(textData);
    }
  }
  
  if (inList) {
    html += '</ul>';
  }
  
  html += '</div>';
  return html;
}

interface PageData {
  size: {
    width: number;
    height: number;
  };
  image: {
    mimetype: string;
    dpi: number;
    size: {
      width: number;
      height: number;
    };
    uri: string;
  };
  page_no: number;
}

interface BboxData {
  l: number;
  t: number;
  r: number;
  b: number;
  coord_origin: string;
}

interface ProvData {
  page_no: number;
  bbox: BboxData;
  charspan: [number, number];
}

interface ImageData {
  mimetype: string;
  dpi: number;
  size: {
    width: number;
    height: number;
  };
  uri: string;
}

interface PictureData {
  self_ref: string;
  parent: {
    $ref: string;
  };
  children: Array<{
    $ref: string;
  }>;
  content_layer: string;
  label: string;
  prov: ProvData[];
  captions: any[];
  references: any[];
  footnotes: any[];
  image: ImageData;
  annotations: any[];
}

interface TableCell {
  bbox: BboxData;
  row_span: number;
  col_span: number;
  start_row_offset_idx: number;
  end_row_offset_idx: number;
  start_col_offset_idx: number;
  end_col_offset_idx: number;
  text: string;
  column_header: boolean;
  row_header: boolean;
  row_section: boolean;
  fillable: boolean;
}

interface TableData {
  table_cells: TableCell[];
  num_rows: number;
  num_cols: number;
  grid: TableCell[][];
}

interface TableStructure {
  self_ref: string;
  parent: {
    $ref: string;
  };
  children: Array<{
    $ref: string;
  }>;
  content_layer: string;
  label: string;
  prov: ProvData[];
  captions: any[];
  references: any[];
  footnotes: any[];
  data: TableData;
  annotations: any[];
}

interface TextData {
  self_ref: string;
  parent: {
    $ref: string;
  };
  children: Array<{
    $ref: string;
  }>;
  content_layer: string;
  label: string;
  prov: ProvData[];
  orig: string;
  text: string;
  level?: number; // For section headers
}

interface DocumentData {
  pages: Record<string, PageData>;
  pictures: PictureData[];
  tables: TableStructure[];
  texts: TextData[];
  [key: string]: any;
}

async function populatePages() {
  try {
    // Read the document.json file
    const documentPath = path.join(__dirname, "../data/trial-001/document.json");
    console.log("Reading document from:", documentPath);
    
    if (!fs.existsSync(documentPath)) {
      throw new Error(`Document file not found at: ${documentPath}`);
    }

    const documentContent = fs.readFileSync(documentPath, "utf8");
    const document: DocumentData = JSON.parse(documentContent);

    if (!document.pages) {
      throw new Error("No pages found in document");
    }

    console.log(`Found ${Object.keys(document.pages).length} pages in document`);

    // First, create or find a protocol to associate pages with
    let protocol = await prisma.protocol.findFirst({
      where: { protocolsId: "trial-001" }
    });

    if (!protocol) {
      console.log("Creating new protocol for trial-001");
      protocol = await prisma.protocol.create({
        data: {
          protocolsId: "trial-001",
          title: "Trial 001 Protocol",
          pageCount: Object.keys(document.pages).length,
        },
      });
    } else {
      console.log("Found existing protocol:", protocol.id);
      // Update page count
      await prisma.protocol.update({
        where: { id: protocol.id },
        data: { pageCount: Object.keys(document.pages).length },
      });
    }

    // Clear existing pages for this protocol to avoid duplicates
    await prisma.page.deleteMany({
      where: { protocolId: protocol.id },
    });

    console.log("Cleared existing pages");

    // Process each page
    const pagePromises = Object.entries(document.pages).map(async ([pageKey, pageData]) => {
      try {
        console.log(`Processing page ${pageData.page_no}`);
        
        // Generate HTML content for this page from texts
        let pageHtml = '';
        if (document.texts && document.texts.length > 0) {
          pageHtml = generatePageHTML(pageData.page_no, document.texts);
        }
        
        // Create the page record
        const page = await prisma.page.create({
          data: {
            pageNumber: pageData.page_no,
            imageUrl: pageData.image.uri,
            html: pageHtml,
            protocolId: protocol.id,
          },
        });

        console.log(`Created page ${pageData.page_no} with ID: ${page.id}`);
        return page;
      } catch (error) {
        console.error(`Error processing page ${pageData.page_no}:`, error);
        throw error;
      }
    });

    // Wait for all pages to be created
    const createdPages = await Promise.all(pagePromises);
    
    console.log(`Successfully created ${createdPages.length} pages`);

    // Now process pictures if they exist
    let createdImages: any[] = [];
    if (document.pictures && document.pictures.length > 0) {
      console.log(`Found ${document.pictures.length} pictures in document`);

      // Clear existing images for this protocol to avoid duplicates
      const pageIds = createdPages.map(page => page.id);
      await prisma.image.deleteMany({
        where: { pageId: { in: pageIds } },
      });

      console.log("Cleared existing images");

      // Process each picture
      const imagePromises = document.pictures.map(async (picture, index) => {
        try {
          // Find the page this picture belongs to based on the prov data
          const pageNumber = picture.prov[0]?.page_no;
          if (!pageNumber) {
            console.warn(`Picture ${index} has no page number in prov data, skipping`);
            return null;
          }

          const associatedPage = createdPages.find(page => page.pageNumber === pageNumber);
          if (!associatedPage) {
            console.warn(`Picture ${index} references page ${pageNumber} which was not found, skipping`);
            return null;
          }

          console.log(`Processing picture ${index} for page ${pageNumber}`);
          
          // Create the image record
          const image = await prisma.image.create({
            data: {
              selfRef: picture.self_ref,
              contentLayer: picture.content_layer,
              label: picture.label,
              pageNumber: pageNumber,
              bbox: JSON.stringify(picture.prov[0].bbox),
              imageUrl: picture.image.uri,
              mimetype: picture.image.mimetype,
              dpi: picture.image.dpi,
              width: picture.image.size.width,
              height: picture.image.size.height,
              pageId: associatedPage.id,
            },
          });

          console.log(`Created image ${index} with ID: ${image.id} for page ${pageNumber}`);
          return image;
        } catch (error) {
          console.error(`Error processing picture ${index}:`, error);
          throw error;
        }
      });

      // Wait for all images to be created, filtering out null values
      const imageResults = await Promise.all(imagePromises);
      createdImages = imageResults.filter(image => image !== null);
      
      console.log(`Successfully created ${createdImages.length} images`);
    }

    // Now process tables if they exist
    let createdTables: any[] = [];
    if (document.tables && document.tables.length > 0) {
      console.log(`Found ${document.tables.length} tables in document`);

      // Clear existing tables for this protocol to avoid duplicates
      const pageIds = createdPages.map(page => page.id);
      await prisma.table.deleteMany({
        where: { pageId: { in: pageIds } },
      });

      console.log("Cleared existing tables");

      // Process each table
      const tablePromises = document.tables.map(async (table, index) => {
        try {
          // Find the page this table belongs to based on the prov data
          const pageNumber = table.prov[0]?.page_no;
          if (!pageNumber) {
            console.warn(`Table ${index} has no page number in prov data, skipping`);
            return null;
          }

          const associatedPage = createdPages.find(page => page.pageNumber === pageNumber);
          if (!associatedPage) {
            console.warn(`Table ${index} references page ${pageNumber} which was not found, skipping`);
            return null;
          }

          console.log(`Processing table ${index} for page ${pageNumber}`);
          
          // Convert table data to HTML
          const htmlContent = convertTableToHTML(table.data);
          
          // Create the table record
          const tableRecord = await prisma.table.create({
            data: {
              selfRef: table.self_ref,
              contentLayer: table.content_layer,
              label: table.label,
              pageNumber: pageNumber,
              bbox: JSON.stringify(table.prov[0].bbox),
              numRows: table.data.num_rows,
              numCols: table.data.num_cols,
              html: htmlContent,
              pageId: associatedPage.id,
            },
          });

          console.log(`Created table ${index} with ID: ${tableRecord.id} for page ${pageNumber}`);
          return tableRecord;
        } catch (error) {
          console.error(`Error processing table ${index}:`, error);
          throw error;
        }
      });

      // Wait for all tables to be created, filtering out null values
      const tableResults = await Promise.all(tablePromises);
      createdTables = tableResults.filter(table => table !== null);
      
      console.log(`Successfully created ${createdTables.length} tables`);
    }
    
    console.log("Page, image, and table population completed!");

    return {
      protocol,
      pages: createdPages,
      images: createdImages,
      tables: createdTables,
    };

  } catch (error) {
    console.error("Error populating pages:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script if called directly
if (require.main === module) {
  populatePages()
    .then((result) => {
      console.log("✅ Script completed successfully");
      console.log(`Created protocol: ${result.protocol.id}`);
      console.log(`Created ${result.pages.length} pages`);
      console.log(`Created ${result.images.length} images`);
      console.log(`Created ${result.tables.length} tables`);
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Script failed:", error);
      process.exit(1);
    });
}

export { populatePages };