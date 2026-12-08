import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ISuggestions } from './../../../suggest/i-suggestions.interface';

@Injectable({
  providedIn: 'root'
})
export class SuggestionsService {
  private readonly apiUrl: string = `${environment.baseURL}/users/suggestions?limit=5`;

  constructor(private _httpClient: HttpClient) {}

  getSuggestions(): Observable<ISuggestions[]> {
    return this._httpClient.get<ISuggestions[]>(this.apiUrl);
  }
}