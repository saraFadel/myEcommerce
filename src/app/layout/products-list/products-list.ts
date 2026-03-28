import { Component, OnInit } from '@angular/core';
import { Product } from '../product/product';
import { ProductService } from '../../core/services/product.service';
import { IProduct } from '../../core/models/product.model';
import { BehaviorSubject, catchError, combineLatest, map, Observable, of, shareReplay, switchMap } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { ICategory } from '../../core/models/category.model';
import { CategoryServive } from '../../core/services/category.servive';

@Component({
    selector: 'app-products-list',
    imports: [Product, AsyncPipe],
    templateUrl: './products-list.html',
    styleUrl: './products-list.css',
})
export class ProductsList implements OnInit {
    private categoryFilter$ = new BehaviorSubject<string>('all');
    private subCategoryFilter$ = new BehaviorSubject<string>('all');
    private searchTerm$ = new BehaviorSubject<string>('');
    private sortBy$ = new BehaviorSubject<string>('newest');

    products$!: Observable<IProduct[]>;
    isFailed: boolean = false;
    mainCategories$!: Observable<ICategory[]>;
    subCategories$!: Observable<ICategory[]>;

    constructor(private _productService: ProductService, private _categoryService: CategoryServive) { }

    ngOnInit(): void {
        const allProducts$ = this._productService.getAllProducts().pipe(
            map(res => res.data),
            catchError(() => {
                this.isFailed = true;
                return of([]);
            }),
            shareReplay(1)
        );

        this.products$ = combineLatest([
            allProducts$,
            this.categoryFilter$,
            this.subCategoryFilter$,
            this.searchTerm$,
            this.sortBy$
        ]).pipe(
            map(([products, mainId, subId, term, sort]) => {
                let filtered = [...products];

                if (mainId !== 'all') {
                    filtered = filtered.filter(p => p.category.parentId?._id === mainId || p.category._id === mainId);
                }
                if (subId !== 'all') {
                    filtered = filtered.filter(p => p.category._id === subId);
                }

                if (term) {
                    filtered = filtered.filter(p =>
                        p.name.toLowerCase().includes(term.toLowerCase()) ||
                        p.desc.toLowerCase().includes(term.toLowerCase())
                    );
                }

                if (sort === 'lowest') {
                    filtered.sort((a, b) => a.price - b.price);
                } else if (sort === 'newest') {
                    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                }

                return filtered;
            })
        );

        this.mainCategories$ = this._categoryService.getMainCategories().pipe(
            map(res => res.data)
        );

        this.subCategories$ = this.categoryFilter$.pipe(
            switchMap(parentId => {
                if (parentId === 'all') return of([]);
                return this._categoryService.getSubCategories(parentId).pipe(
                    map(res => res.data)
                );
            })
        );
    }

    changeMainCategory(event: Event) {
        const id = (event.target as HTMLSelectElement).value;
        this.categoryFilter$.next(id);
        this.subCategoryFilter$.next('all');
    }

    changeSubCategory(event: Event) {
        const id = (event.target as HTMLSelectElement).value;
        this.subCategoryFilter$.next(id);
    }

    onSearch(event: Event) {
        const term = (event.target as HTMLInputElement).value;
        this.searchTerm$.next(term);
    }

    onSortChange(event: Event) {
        const val = (event.target as HTMLSelectElement).value;
        this.sortBy$.next(val);
    }
}
