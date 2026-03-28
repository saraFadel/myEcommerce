import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { IProduct, IProductsRes } from '../../core/models/product.model';
import { CommonModule } from '@angular/common';
import { CategoryServive } from '../../core/services/category.servive';
import { ICategory, ICategoriesRes } from '../../core/models/category.model';
import { enviornment } from '../../../enviornments/enviornments';

@Component({
  selector: 'app-products-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './products-admin.html',
  styleUrl: './products-admin.css',
})
export class ProductsAdmin implements OnInit {
  products$!: Observable<IProduct[]>;
  cacheMessage: string = '';
  productForm: FormGroup;
  
  allCategories: ICategory[] = [];
  parentCategories: ICategory[] = [];
  subCategories: ICategory[] = [];

  showModal: boolean = false;
  selectedProduct: IProduct | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  staticURL: string = enviornment.staticFilesURL;

  constructor(
    private productService: ProductService,
    private _cdr: ChangeDetectorRef, 
    private categoryService: CategoryServive, 
    private fb: FormBuilder
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      desc: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(1)]],
      slug: ['', Validators.required],
      stock: [0, Validators.required],
      parentCategory: [''], 
      category: ['', Validators.required], 
      img: [null]
    });
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();

    this.productForm.get('name')?.valueChanges.subscribe((name: string | null) => {
      if (name && !this.selectedProduct) {
        const slug = name.toLowerCase().trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_-]+/g, '-')
          .replace(/^-+|-+$/g, '');
        this.productForm.patchValue({ slug }, { emitEvent: false });
      }
    });

    this.productForm.get('parentCategory')?.valueChanges.subscribe((parentId: string | null) => {
      this.subCategories = this.allCategories.filter(c => c.parentId === parentId);
      this.productForm.get('category')?.setValue(''); 
    });
  }

  loadProducts(): void {
    this.products$ = this.productService.getAllProducts().pipe(
      tap((res: IProductsRes) => this.cacheMessage = res.message),
      map((res: IProductsRes) => res.data)
    );
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe((res: ICategoriesRes) => {
      this.allCategories = res.data;
      this.parentCategories = this.allCategories.filter(c => c.parentId === null);
    });
  }

  openModal(product: IProduct | null = null): void {
    this.selectedProduct = product;
    this.showModal = true;
    this.imagePreview = null;

    if (product) {
      const prodCat = product.category;
      
      if (prodCat?.parentId) {
        const pId = typeof prodCat.parentId === 'string' ? prodCat.parentId : prodCat.parentId._id;
        this.productForm.patchValue({ parentCategory: pId });
        this.subCategories = this.allCategories.filter(c => c.parentId === pId);
      }

      this.productForm.patchValue({
        name: product.name,
        desc: product.desc,
        price: product.price,
        slug: product.slug,
        stock: product.stock,
        category: prodCat?._id
      });
      
      this.imagePreview = product.imgURL;
      this._cdr.detectChanges(); 
    } else {
      this.productForm.reset({ price: 0, stock: 0, parentCategory: '', category: '' });
    }
  }

  onFileChange(event: Event): void {
    const element = event.target as HTMLInputElement;
    const file = element.files?.item(0);
    if (file) {
      this.productForm.patchValue({ img: file });
      const reader = new FileReader();
      reader.onload = () => this.imagePreview = reader.result;
      reader.readAsDataURL(file);
    }
  }

  saveProduct(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const formData = new FormData();
    const formValue = this.productForm.value;

    formData.append('name', formValue.name);
    formData.append('desc', formValue.desc);
    formData.append('price', formValue.price.toString());
    formData.append('slug', formValue.slug);
    formData.append('stock', formValue.stock.toString());
    formData.append('category', formValue.category);

    if (formValue.img instanceof File) {
      formData.append('img', formValue.img);
    }

    const request = this.selectedProduct 
      ? this.productService.updateProduct(this.selectedProduct._id, formData)
      : this.productService.createProduct(formData);

    request.subscribe({
      next: () => {
        this.showModal = false;
        this.loadProducts();
        this._cdr.detectChanges();
      },
      error: (err: { error: { message: string } }) => console.error("Server Error:", err.error.message)
    });
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe(() => this.loadProducts());
    }
  }
}
