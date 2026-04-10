const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// 🔽 limpiar dirección
function cleanAddress(fullAddress) {
  return fullAddress.split(',')[0].trim();
}

async function testPermitClick() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  // 🔥 ARCHIVO DE DIRECCIONES
  const filePath = path.join(__dirname, 'ADDRESSES.txt');

  const addresses = fs.readFileSync(filePath, 'utf-8')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  console.log(`📂 Loaded ${addresses.length} addresses\n`);

  // 🔥 LIMPIAR results.txt AL INICIO (IMPORTANTE)
  fs.writeFileSync('results.txt', 'Address | Roofing Date\n');

  try {
    for (let address of addresses) {

      console.log('\n====================================');
      console.log(`🔍 PROCESSING: ${address}`);
      console.log('====================================');

      const clean = cleanAddress(address);

      await page.goto('https://cityofdelraybeachfl-energovweb.tylerhost.net/apps/selfservice#/search');
      await page.waitForTimeout(3000);

      console.log(`Typing address: ${clean}`);
      await page.fill('#SearchKeyword', clean);
      await page.waitForTimeout(500);

      console.log('Clicking search...');
      await page.click('#button-Search');
      await page.waitForTimeout(5000);

      // 🔽 CLICK PERMIT
      await page.waitForSelector('#link-SearchResultFilter-Permit', { state: 'attached', timeout: 15000 });

      const permits = page.locator('#link-SearchResultFilter-Permit');
      const count = await permits.count();

      let clicked = false;

      for (let i = 0; i < count; i++) {
        const el = permits.nth(i);

        if (await el.isVisible()) {
          await el.scrollIntoViewIfNeeded();
          await el.click();
          clicked = true;
          break;
        }
      }

      if (!clicked) {
        console.log('❌ No Permit button found, skipping...');
        fs.appendFileSync('results.txt', `${clean} | No Permit Button\n`);
        continue;
      }

      console.log('✅ Permit clicked');
      await page.waitForTimeout(5000);

      // 🔽 SORT
      await page.waitForSelector('#PermitCriteria_SortBy', { timeout: 10000 });
      await page.selectOption('#PermitCriteria_SortBy', 'string:IssueDate');
      await page.waitForTimeout(4000);

      // 🔽 DESCENDING
      await page.waitForSelector('#SortAscending', { timeout: 10000 });
      await page.selectOption('#SortAscending', 'boolean:false');
      await page.waitForTimeout(4000);

      // 🔽 RESULTS PER PAGE
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(3000);

      await page.waitForSelector('#pageSizeList', { timeout: 10000 });
      await page.selectOption('#pageSizeList', '100');
      await page.waitForTimeout(5000);

      // 🔽 BUSCAR ROOFING
      const pageText = await page.textContent('body');
      const permitBlocks = pageText.split('Permit Number');

      let found = false;

      for (let permit of permitBlocks) {
        const upper = permit.toUpperCase();

        if (
          upper.includes('ROOF') ||
          upper.includes('REROOF') ||
          upper.includes('RE-ROOF')
        ) {
          const match = permit.match(/Issued Date\s*(\d{2}\/\d{2}\/\d{4})/);
          let issuedDate = match ? match[1] : 'Not found';

          console.log('==============================');
          console.log('🏠 RESULTADO');
          console.log(`📍 ${clean}`);
          console.log(`📅 Roofing Date: ${issuedDate}`);
          console.log('==============================');

          // 🔥 GUARDAR RESULTADO
          fs.appendFileSync('results.txt', `${clean} | ${issuedDate}\n`);

          found = true;
          break;
        }
      }

      if (!found) {
        console.log(`❌ No roofing permit found for ${clean}`);
        fs.appendFileSync('results.txt', `${clean} | Not found\n`);
      }

      await page.waitForTimeout(3000);
    }

    console.log('\n✅ ALL ADDRESSES PROCESSED');
    console.log('📄 Results saved in results.txt');

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await browser.close();
  }
}

testPermitClick();