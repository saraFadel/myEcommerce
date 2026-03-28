import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { enviornment } from '../../../enviornments/enviornments';

@Component({
  selector: 'app-un-authorized',
  imports: [RouterLink],
  templateUrl: './un-authorized.html',
  styleUrl: './un-authorized.css',
})
export class UnAuthorized {
  logo = enviornment.logo

}
