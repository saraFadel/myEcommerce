import { Component } from '@angular/core';
import { ProductsList } from '../products-list/products-list';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [ProductsList, RouterOutlet],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

}
