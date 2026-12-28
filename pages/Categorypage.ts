import {Page , Locator} from '@playwright/test';

export class CategoryPage{
    private readonly page : Page
    readonly categoryText: Locator;
    private readonly womenCategory : Locator;
    private readonly dressCategory : Locator;
    readonly womenDressProductsText: Locator;
    private readonly menCategory : Locator;
    private readonly tshirtsCategory : Locator;
    readonly menTshirtsProductsText: Locator;
    readonly brandsText: Locator;
    readonly brandLinks: Locator;

    constructor(page : Page){
        this.page = page;
        this.categoryText = page.getByRole('heading', { name: 'Category' });
        this.womenCategory = page.locator('#accordian a[href="#Women"]');
        this.dressCategory = page.locator('#Women a[href="/category_products/1"]');
        this.womenDressProductsText = page.getByRole('heading', { name: 'Women - Dress Products' });
        this.menCategory = page.locator('#accordian a[href="#Men"]');
        this.tshirtsCategory = page.locator('#Men a[href="/category_products/3"]');
        this.menTshirtsProductsText = page.getByRole('heading', { name: 'Men - Tshirts Products' });
        this.brandsText = page.getByRole('heading', { name: 'Brands' });
        this.brandLinks = page.locator('.brands-name a');
    }

    async clickOnWomenCategory(){
        await this.womenCategory.click();
    }

    async clickOnDressCategory(){
        await this.dressCategory.click();
        await this.page.waitForURL('**/category_products/1');
    }

    async clickOnMenCategory(){
        await this.menCategory.click();
    }

    async clickOnTshirtsCategory(){
        await this.tshirtsCategory.click();
        await this.page.waitForURL('**/category_products/3');
    }

    async clickOnBrandName(brandName: string){
        await this.brandLinks.filter({ hasText: brandName }).click();
    }

    async getBrandProductsText(brandName: string){
        return this.page.getByRole('heading', { name: `Brand - ${brandName} Products` });
    }
}
