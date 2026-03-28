import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { IProduct } from '../../core/models/product.model';
import { CommonModule } from '@angular/common';
import { CategoryServive } from '../../core/services/category.servive';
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
  
  allCategories: any[] = [];
  parentCategories: any[] = [];
  subCategories: any[] = [];

  showModal = false;
  selectedProduct: IProduct | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  staticURL = enviornment.staticFilesURL;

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
      parentCategory: [''], // Helper for UI filtering
      category: ['', Validators.required], // This is the ID sent to backend
      img: [null]
    });
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();

    // 1. Auto-generate Slug from Name
    this.productForm.get('name')?.valueChanges.subscribe(name => {
      if (name && !this.selectedProduct) { // Only auto-fill if it's a NEW product
        const slug = name.toLowerCase().trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_-]+/g, '-')
          .replace(/^-+|-+$/g, '');
        this.productForm.patchValue({ slug }, { emitEvent: false });
      }
    });

    // 2. Filter Subcategories based on Parent Selection
    this.productForm.get('parentCategory')?.valueChanges.subscribe(parentId => {
      this.subCategories = this.allCategories.filter(c => c.parentId?._id === parentId);
      this.productForm.get('category')?.setValue(''); // Reset sub-selection
    });
  }

  loadProducts() {
    this.products$ = this.productService.getAllProducts().pipe(
      tap(res => this.cacheMessage = res.message), // Capture the message here
      map(res => res.data)
    );
  }

  loadCategories() {
    this.categoryService.getAllCategories().subscribe(res => {
      this.allCategories = res.data;
      // Filter only those that don't have a parentId (Main Categories)
      this.parentCategories = this.allCategories.filter(c => !c.parentId);
    });
  }

  openModal(product: IProduct | null = null) {
  this.selectedProduct = product;
  this.showModal = true;
  this.imagePreview = null;

  if (product) {
    const prodCat = product.category as any;

    // 1. If it has a parent, trigger the sub-category filter first
    if (prodCat?.parentId) {
      this.productForm.patchValue({ parentCategory: prodCat.parentId._id });
    }

    setTimeout(() => {
      this.productForm.patchValue({
        ...product,
        category: prodCat?._id || product.category
      });
      
      this.imagePreview = product.imgURL;
      this._cdr.detectChanges(); 
    }, 50);

  } else {
    this.productForm.reset({ price: 0, stock: 0, parentCategory: '', category: '' });
  }
}


  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.productForm.patchValue({ img: file });
      const reader = new FileReader();
      reader.onload = () => this.imagePreview = reader.result;
      reader.readAsDataURL(file);
    }
  }

  saveProduct() {
    const formData = new FormData();
    const formValue = this.productForm.value;

    formData.append('name', formValue.name);
    formData.append('desc', formValue.desc);
    formData.append('price', formValue.price.toString());
    formData.append('slug', formValue.slug);
    formData.append('stock', formValue.stock.toString());
    formData.append('category', formValue.category); // This should be the sub-category ID

    if (formValue.img) {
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
      error: (err) => console.error("Server Error Details:", err.error) // Check this if 400 persists
    });
  }


  onDelete(id: string) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe(() => this.loadProducts());
    }
  }
}
