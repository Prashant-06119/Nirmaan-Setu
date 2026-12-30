import {test,expect} from '@playwright/test';
test('composed café showcase renders labelled photographs and menu on desktop and mobile',async({page})=>{
 await page.goto('/shop/demo-bean-bloom');
 const store=page.locator('.composed-store');await expect(store).toHaveClass(/catalogue-menu/);
 await expect(store.locator('.hero-cinematic')).toBeVisible();
 const image=store.locator('.compose-hero-media img');await expect(image).toHaveAttribute('src','/storefront-mood/coffee.webp');
 await expect(image).toBeVisible();await expect.poll(()=>image.evaluate(i=>(i as HTMLImageElement).naturalWidth)).toBeGreaterThan(200);
 await expect(store.getByText('Illustrative imagery')).toBeVisible();
 await expect(store.locator('.text-product')).toHaveCount(4);await expect(store.locator('.product-photo')).toHaveCount(0);
 await page.screenshot({path:'test-results/composed-cafe-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
 await expect(store.getByRole('heading',{name:'Cappuccino'})).toBeVisible();
 await store.getByRole('button',{name:'View Cappuccino',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.screenshot({path:'test-results/composed-cafe-mobile.png',fullPage:true});
});
test('manual design composition supports distinct industries, persistence, palette and photo opt-out',async({page})=>{
 await page.goto('/workspace');await page.getByRole('button',{name:'Design studio',exact:true}).click();
 await page.getByRole('button',{name:/Tech showroom/}).click();
 const store=page.locator('.composed-store');await expect(store.locator('.hero-showcase')).toBeVisible();await expect(store.locator('.compose-hero-media img')).toHaveAttribute('src','/storefront-mood/electronics.webp');
 await page.getByRole('button',{name:/Patisserie/}).click();await expect(store.locator('.hero-editorial')).toBeVisible();await expect(store).toHaveClass(/catalogue-mosaic/);
 await expect(store.locator('.compose-hero-media img')).toHaveAttribute('src','/storefront-mood/bakery.webp');
 await page.getByLabel('Hero composition').selectOption('reverse');await expect(store.locator('.hero-reverse')).toBeVisible();
 await page.getByRole('button',{name:'midnight composition palette'}).click();await expect(store).toHaveCSS('background-color','rgb(18, 27, 41)');
 await page.getByLabel('Illustrative hero imagery').selectOption('none');await expect(store.locator('.compose-hero-media')).toHaveCount(0);
 // Photo-free hero variants must retain the full content width.
 for(const hero of ['editorial','showcase','offset','split','centered','minimal','poster','framed','cinematic','reverse']){
  await page.getByLabel('Hero composition').selectOption(hero);
  const section=store.locator('.compose-hero');
  await expect(section).toHaveClass(new RegExp('hero-'+hero));
  expect(await section.evaluate(el=>getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length)).toBe(1);
 }
 await page.getByRole('button',{name:'Save draft'}).click();await page.reload();await expect(page.locator('.composed-store .hero-reverse')).toBeVisible();await expect(page.locator('.compose-hero-media')).toHaveCount(0);
});
