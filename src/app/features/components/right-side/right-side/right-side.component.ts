import { Component, OnInit } from '@angular/core';
import { SuggestionsService } from './../../../../core/services/suggest/suggestions.service'; // أظبطي مسار الـ Service لو مختلف
import { ISuggestions } from './../../../../suggest/i-suggestions.interface'

@Component({
  selector: 'app-right-side',
  standalone: true,
  imports: [],
  templateUrl: './right-side.component.html',
  styleUrl: './right-side.component.css'
})
export class RightSideComponent implements OnInit {


  suggestionsList:ISuggestions[] = [];
friends:ISuggestions[]=[]
  constructor(private _suggestionsService: SuggestionsService) {}

  // 3. بننادي على الفانكشن أول ما الـ Component يحمل
  ngOnInit(): void {
    this.getSuggestionsData();
  }

  getSuggestionsData(): void {
    this._suggestionsService.getSuggestions().subscribe({
      next: (res) => {
        this.suggestionsList = res;
        console.log('Suggestions:', this.suggestionsList);
      },
      error: (err) => {
        console.error('Error fetching suggestions:', err);
      }
    });
  }

}
