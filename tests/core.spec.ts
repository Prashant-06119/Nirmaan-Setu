import {test,expect} from '@playwright/test';
import sharp from 'sharp';
test('marketing and public demo storefront',async({page})=>{await page.goto('/');await expect(page.getByRole('heading',{name:/Don't build a website/})).toBeVisible();await page.screenshot({path:'test-results/marketing.png',fullPage:true});await page.getByRole('link',{name:'Explore demo storefront'}).click();await expect(page.getByText(/DEMONSTRATION STOREFRONT/)).toBeVisible();await page.getByRole('textbox',{name:'Search products'}).fill('Kurta');await expect(page.getByRole('heading',{name:'Cotton Kurta'})).toBeVisible();await expect(page.getByRole('heading',{name:'Classic Shirt'})).toHaveCount(0);await page.getByRole('button',{name:'View Cotton Kurta',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.getByRole('button',{name:'Close product details'}).click();await expect(page.getByRole('dialog')).toHaveCount(0)});
test('demo edit, undo, save, reload, version, QR',async({page})=>{await page.goto('/workspace');await expect(page.getByText('Local demo.',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Voice builder'})).toBeVisible();await page.screenshot({path:'test-results/workspace.png',fullPage:true});await page.getByText('Manual business details').click();await page.getByLabel('Business name').fill('Demo Boutique');await expect(page.locator('.shop-nav strong')).toHaveText('Demo Boutique');await page.getByRole('button',{name:'Undo',exact:true}).click();await expect(page.locator('.shop-nav strong')).toHaveText('Sharma Fashion');await page.getByRole('button',{name:'Redo',exact:true}).click();await expect(page.locator('.shop-nav strong')).toHaveText('Demo Boutique');await page.getByRole('button',{name:'Save draft'}).click();await expect(page.getByRole('status')).toContainText('Draft saved on this browser');await page.reload();await expect(page.locator('.shop-nav strong')).toHaveText('Demo Boutique');await page.getByRole('button',{name:'Version history'}).click();await expect(page.getByRole('button',{name:'Restore'})).toBeVisible();await page.getByRole('button',{name:'Publish & share'}).click();await expect(page.getByAltText('QR code for storefront')).toBeVisible();await expect(page.getByLabel('Storefront URL')).toHaveValue(/demo-sharma-fashion/);const download=page.waitForEvent('download');await page.getByRole('link',{name:'Download QR code'}).click();expect((await download).suggestedFilename()).toBe('nirmaansetu-qr.png')});
test('catalogue CRUD, unavailable AI, blocked publish',async({page})=>{await page.goto('/workspace');await page.getByRole('button',{name:'Catalogue',exact:true}).click();await page.getByRole('button',{name:'Add product'}).click();const last=page.getByLabel('Product name').last();await last.fill('Linen Shirt');await page.getByLabel('Product price').last().fill('499');await page.getByRole('button',{name:'Save draft'}).click();await expect(page.getByRole('status')).toContainText('Draft saved');await page.getByRole('button',{name:'Delete Linen Shirt'}).click();await expect(page.getByLabel('Product name')).toHaveCount(3);await page.getByRole('button',{name:'Voice builder'}).click();await page.getByLabel('Business description or edit command').fill('Make my shop green');await page.getByRole('button',{name:'Generate / propose edit'}).click();await expect(page.getByRole('status')).toContainText('AI provider is not configured');await page.getByRole('button',{name:'Publish',exact:true}).click();await expect(page.getByRole('status')).toContainText('Publishing requires an account')});
test('mobile layout and recording consent',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await expect(page.getByRole('link',{name:/Speak to build/i}).first()).toBeVisible();await page.screenshot({path:'test-results/mobile.png',fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);await page.goto('/workspace');await page.getByRole('button',{name:'Start recording'}).click();await expect(page.getByText('Please consent to audio processing first.')).toContainText('consent');await page.getByRole('button',{name:'Mobile preview'}).click();await expect(page.locator('.preview-frame.mobile')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391)});
test('unauthenticated APIs fail closed',async({request})=>{let r=await request.post('/api/store',{data:{action:'publish',store:{}}});expect([401,503]).toContain(r.status());r=await request.post('/api/ai',{data:{transcript:'hello'}});expect([401,503]).toContain(r.status());r=await request.post('/api/billing',{data:{action:'checkout',plan:'starter'}});expect([401,503]).toContain(r.status());r=await request.get('/api/admin');expect([401,503]).toContain(r.status());r=await request.get('/shop/not-a-real-store');expect(r.status()).toBe(404)});

test('browser microphone recording with synthetic test input',async({page,context})=>{test.skip(!process.env.CHROMIUM_PATH,'Requires Chromium with fake test media flags');await context.grantPermissions(['microphone']);await page.goto('/workspace');await page.getByLabel('I consent to sending audio').check();await page.getByRole('button',{name:'Start recording'}).click();await expect(page.getByRole('button',{name:'Stop recording'})).toBeVisible();await page.waitForTimeout(1100);await page.getByRole('button',{name:'Stop recording'}).click();await expect(page.locator('audio')).toBeVisible();await expect(page.getByRole('button',{name:'Transcribe audio'})).toBeVisible()});
test('localized preview, featured toggle, printable QR and local image upload',async({page})=>{
 await page.goto('/workspace');await page.getByText('Manual business details').click();
 await page.getByLabel('Published website language').selectOption('Hindi');await expect(page.locator('.shop-nav')).toContainText('उत्पाद');
 await page.getByRole('button',{name:'Catalogue',exact:true}).click();
 await page.getByLabel('Featured').first().uncheck();
 await page.getByLabel('Upload image for Cotton Kurta').setInputFiles({name:'corrupt.png',mimeType:'image/png',buffer:Buffer.from('invalid PNG')});await expect(page.getByRole('status')).toContainText('could not be decoded');
 const image=await sharp({create:{width:32,height:32,channels:3,background:'#e8a54b'}}).png().toBuffer();
 await page.getByLabel('Upload image for Cotton Kurta').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:image});await expect(page.getByRole('status')).toContainText('Image added to draft.');
 await expect(page.locator('.upload-photo img').first()).toBeVisible();
 await page.getByRole('button',{name:'Publish & share'}).click();
 await expect(page.getByAltText('QR code for storefront')).toBeVisible();
 const downloading=page.waitForEvent('download');await page.getByRole('button',{name:'Download printable poster'}).click();expect((await downloading).suggestedFilename()).toBe('nirmaansetu-qr-poster.png');
});
test('media endpoints fail closed with invalid or unauthenticated requests',async({request})=>{
 const upload=await request.post('/api/media',{multipart:{image:{name:'bad.png',mimeType:'image/png',buffer:Buffer.from('invalid')}}});expect([401,503]).toContain(upload.status());
 const get=await request.get('/api/media/demo-sharma-fashion/invalid/invalid.webp');expect(get.status()).toBe(404);
 const health=await request.get('/api/health');expect(health.ok()).toBeTruthy();expect((await health.json()).ai).toBe(false);
});
test('café preset, social links, uploaded logo and hidden catalogue products persist locally',async({page})=>{
 await page.goto('/shop/demo-bean-bloom');await expect(page.getByRole('heading',{name:'Cappuccino'})).toBeVisible();await expect(page.getByText(/DEMONSTRATION STOREFRONT/)).toBeVisible();await page.goto('/workspace');await page.getByRole('button',{name:'Try café example'}).click();await page.getByText('Manual business details').click();
 await page.getByLabel('Business category').selectOption('Food & Café');
 await page.getByLabel('Business name').fill('Bean & Bloom');
 await page.getByRole('button',{name:'Café',exact:true}).click();
 await expect(page.locator('.storefront.category-food.layout-studio')).toBeVisible();
 await expect(page.locator('.shop-nav')).toContainText('Menu');
 await page.getByLabel('Instagram profile URL').fill('https://www.instagram.com/beanandbloom');
 await expect(page.locator('.shop-contact').getByRole('link',{name:'Instagram'})).toHaveAttribute('href','https://www.instagram.com/beanandbloom');
 const logo=await sharp({create:{width:32,height:32,channels:3,background:'#b67b40'}}).png().toBuffer();
 await page.getByLabel('Business logo').setInputFiles({name:'logo.png',mimeType:'image/png',buffer:logo});
 await expect(page.locator('.shop-logo img')).toBeVisible();
 await expect(page.getByLabel('Hide NirmaanSetu branding (Business plan)')).toBeDisabled();
 await page.getByRole('button',{name:'Catalogue',exact:true}).click();await page.getByLabel('Hide from website').first().check();
 await page.getByRole('button',{name:'Voice builder',exact:true}).click();
 await expect(page.locator('.shop-products').getByRole('heading',{name:'Espresso'})).toHaveCount(0);
 await page.getByRole('button',{name:'Save draft'}).click();await expect(page.getByRole('status')).toContainText('Draft saved on this browser');
 await page.reload();await expect(page.locator('.shop-brand')).toHaveText('Bean & Bloom');await expect(page.locator('.shop-logo img')).toBeVisible();
 await expect(page.locator('.shop-products').getByRole('heading',{name:'Espresso'})).toHaveCount(0);
 await page.screenshot({path:'test-results/cafe-editor.png',fullPage:true});
});
test('design studio presets, section ordering, gallery, FAQ, SEO and saved preview',async({page})=>{
 await page.goto('/workspace');await page.getByRole('button',{name:'Try café example'}).click();
 await page.getByRole('button',{name:'Design studio',exact:true}).click();
 await page.getByRole('button',{name:/Espresso house/}).click();
 await expect(page.getByRole('button',{name:/Espresso house/})).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.storefront')).toHaveClass(/preset-espresso/);
 await page.getByRole('button',{name:'Move About up'}).click();
 await page.getByText('Photo gallery (0/8)',{exact:true}).click();
 await page.getByRole('button',{name:'Add gallery section'}).click();
 const image=await sharp({create:{width:32,height:32,channels:3,background:'#b67b40'}}).png().toBuffer();
 await page.getByLabel('Upload gallery photo').setInputFiles({name:'cafe.png',mimeType:'image/png',buffer:image});
 await expect(page.getByText('Photo gallery (1/8)',{exact:true})).toBeVisible();
 await page.getByLabel('Caption',{exact:true}).fill('Our café');
 await page.getByText('FAQs and testimonials',{exact:true}).click();await page.getByRole('button',{name:'Add FAQ'}).click();
 await page.getByLabel('Question',{exact:true}).fill('Do you serve coffee?');await page.getByLabel('Answer',{exact:true}).fill('Yes, see our menu.');
 await page.getByText('SEO and customer enquiries',{exact:true}).click();await page.getByLabel('Search title').fill('Bean & Bloom Café');
 await page.getByLabel('Enable customer enquiry form').check();
 await page.getByRole('button',{name:'Save draft'}).click();await expect(page.getByRole('status')).toContainText('Draft saved');
 await page.reload();await expect(page.locator('.storefront')).toHaveClass(/preset-espresso/);
 await expect(page.locator('.storefront')).toContainText('Do you serve coffee?');
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Toggle menu'}).click();await page.getByRole('button',{name:'Design studio',exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
 await page.screenshot({path:'test-results/studio-mobile.png',fullPage:true});
});
test('advanced APIs fail closed and unpublished subpages return 404',async({request})=>{
 const w=await request.get('/api/workspace');expect([401,503]).toContain(w.status());
 const e=await request.post('/api/enquiries',{data:{slug:'invalid',name:'',message:'',contact:'',consent:false}});expect([400,403,422,503]).toContain(e.status());
 const p=await request.get('/shop/not-a-real-store/products');expect(p.status()).toBe(404);
});

test('portable static HTML download contains safe saved storefront content',async({page})=>{
 await page.goto('/workspace');await page.getByRole('button',{name:'Try café example'}).click();
 await page.getByRole('button',{name:'Settings',exact:true}).click();
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Download static website (HTML)'}).click();
 const file=await download;expect(file.suggestedFilename()).toMatch(/\.html$/);const saved=await file.path();expect(saved).toBeTruthy();
 const html=await (await import('node:fs/promises')).readFile(saved!,'utf8');expect(html).toContain('Cappuccino');expect(html).toContain('Illustrative demonstration');expect(html).not.toContain('<script');expect(html).not.toContain('<form');
});

test('platform job and domain APIs require authentication',async({request})=>{
 for(const path of ['/api/ai/jobs','/api/domains']){
  expect([401,503]).toContain((await request.get(path)).status());
  expect([401,503]).toContain((await request.post(path,{data:{}})).status());
 }
});
