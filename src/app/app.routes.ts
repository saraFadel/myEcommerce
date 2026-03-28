import { Routes } from '@angular/router';
import { Login } from './externalComponents/login/login';
import { Layout } from './layout/layout';
import { Home as LayoutHome } from './layout/home/home';
import { ProductDetails } from './layout/product-details/product-details';
import { Faq } from './layout/faq/faq';
import { Testmonials } from './layout/testmonials/testmonials';
import { Cart } from './layout/cart/cart';
import { userCanMatchGuardGuard } from './core/guards/user-can-match-guard-guard';
import { Register } from './externalComponents/register/register';
import { unsavedChangesGuard } from './core/guards/unsaved-changes-guard';
import { UnAuthorized } from './externalComponents/un-authorized/un-authorized';
import { NotFound } from './externalComponents/not-found/not-found';
import { Dashboard } from './dashboard/dashboard';
import { HomeAdmin } from './dashboard/home-admin/home-admin';
import { adminGuard } from './core/guards/admin-guard';
import { FaqAdmin } from './dashboard/faq-admin/faq-admin';
import { UsersAdmin } from './dashboard/users-admin/users-admin';
import { ProductsAdmin } from './dashboard/products-admin/products-admin';
import { OrdersAdmin } from './dashboard/orders-admin/orders-admin';
import { CategoriesAdmin } from './dashboard/categories-admin/categories-admin';
import { TestimonialsAdmin } from './dashboard/testimonials-admin/testimonials-admin';

export const routes: Routes = [
    {
        path: '', component: Layout, children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },
            { path: 'home', component: LayoutHome },
            { path: 'account', loadComponent: () => import('./layout/account/account').then(c => c.Account), canMatch: [userCanMatchGuardGuard] },
            { path: 'product/:slug', component: ProductDetails },
            { path: 'faq', component: Faq },
            { path: 'testmonials', component: Testmonials },
            { path: 'cart', component: Cart },
            { path: 'order', loadComponent: () => import('./layout/account/order/order').then(c => c.Order), canMatch: [userCanMatchGuardGuard] },


        ]
    },

    {path: 'dashboard', component: Dashboard, canActivate: [adminGuard], children:[
        {path: '', redirectTo: 'admin', pathMatch: 'full'},
        {path: 'admin', component: HomeAdmin},
        {path: 'faq', component: FaqAdmin},
        {path: 'categories', component: CategoriesAdmin},
        {path: 'testimonials', component: TestimonialsAdmin},
        {path: 'users', component: UsersAdmin},
        {path: 'products', component: ProductsAdmin},
        {path: 'orders', component: OrdersAdmin},
    ]},

    { path: 'login', component: Login },
    { path: 'register', component: Register, canDeactivate: [unsavedChangesGuard] },
    { path: 'unauthorized', component: UnAuthorized },
    { path: '**', component: NotFound }
];
