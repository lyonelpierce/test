#!/usr/bin/env node

// Test script to verify GraphQL API functionality
// Run with: node scripts/test-graphql.js

const fetch = require('node-fetch');

const GRAPHQL_URL = 'http://localhost:4000/graphql';

async function testQuery(query, variables = {}) {
  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  const result = await response.json();
  return result;
}

async function runTests() {
  console.log('🧪 Testing GraphQL API...\n');

  try {
    // Test 1: List protocols
    console.log('1. Testing protocols query...');
    const protocolsResult = await testQuery(`
      query {
        protocols(first: 5) {
          edges {
            node {
              id
              title
              pageCount
            }
          }
          totalCount
          pageInfo {
            hasNextPage
          }
        }
      }
    `);
    
    if (protocolsResult.errors) {
      console.error('❌ Protocols query failed:', protocolsResult.errors);
    } else {
      console.log('✅ Protocols query successful');
      console.log(`   Found ${protocolsResult.data.protocols.totalCount} protocols`);
      console.log(`   First protocol: ${protocolsResult.data.protocols.edges[0]?.node.title || 'None'}\n`);
    }

    // Test 2: List pages
    console.log('2. Testing pages query...');
    const pagesResult = await testQuery(`
      query {
        pages(first: 5) {
          edges {
            node {
              id
              pageNumber
              protocol {
                title
              }
            }
          }
          totalCount
        }
      }
    `);
    
    if (pagesResult.errors) {
      console.error('❌ Pages query failed:', pagesResult.errors);
    } else {
      console.log('✅ Pages query successful');
      console.log(`   Found ${pagesResult.data.pages.totalCount} pages\n`);
    }

    // Test 3: List images
    console.log('3. Testing images query...');
    const imagesResult = await testQuery(`
      query {
        images(first: 5) {
          edges {
            node {
              id
              label
              width
              height
              page {
                pageNumber
              }
            }
          }
          totalCount
        }
      }
    `);
    
    if (imagesResult.errors) {
      console.error('❌ Images query failed:', imagesResult.errors);
    } else {
      console.log('✅ Images query successful');
      console.log(`   Found ${imagesResult.data.images.totalCount} images\n`);
    }

    // Test 4: List tables
    console.log('4. Testing tables query...');
    const tablesResult = await testQuery(`
      query {
        tables(first: 5) {
          edges {
            node {
              id
              label
              numRows
              numCols
              page {
                pageNumber
              }
            }
          }
          totalCount
        }
      }
    `);
    
    if (tablesResult.errors) {
      console.error('❌ Tables query failed:', tablesResult.errors);
    } else {
      console.log('✅ Tables query successful');
      console.log(`   Found ${tablesResult.data.tables.totalCount} tables\n`);
    }

    // Test 5: Search protocols
    console.log('5. Testing protocol search...');
    const searchResult = await testQuery(`
      query SearchProtocols($query: String!) {
        protocols(query: $query, first: 3) {
          edges {
            node {
              id
              title
            }
          }
          totalCount
        }
      }
    `, { query: 'protocol' });
    
    if (searchResult.errors) {
      console.error('❌ Search query failed:', searchResult.errors);
    } else {
      console.log('✅ Search query successful');
      console.log(`   Found ${searchResult.data.protocols.totalCount} matching protocols\n`);
    }

    console.log('🎉 All tests completed!');

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

// Check if node-fetch is available
try {
  require('node-fetch');
  runTests();
} catch (error) {
  console.log('📦 Installing node-fetch for testing...');
  const { exec } = require('child_process');
  exec('npm install node-fetch@2', (error) => {
    if (error) {
      console.error('Failed to install node-fetch:', error);
      console.log('\n💡 To run this test manually, install node-fetch:');
      console.log('   npm install node-fetch@2');
      console.log('   node scripts/test-graphql.js');
    } else {
      console.log('✅ node-fetch installed, running tests...\n');
      runTests();
    }
  });
}