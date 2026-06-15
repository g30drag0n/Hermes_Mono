import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoTourComponent } from '../../shared/demo-tour/demo-tour.component';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [RouterLink, DemoTourComponent],
  templateUrl: './demo.component.html',
  styleUrls: ['./demo.component.css']
})
export class DemoComponent {}
