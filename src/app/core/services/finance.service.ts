import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  FinanceVueGlobale,
  FinanceParCampagneResponse,
  FinanceTresorerie,
  FinanceReversementsResponse,
  FinanceAlertes,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class FinanceService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  getVueGlobale(): Observable<FinanceVueGlobale> {
    return this.http.get<FinanceVueGlobale>(`${this.api}${environment.endpoints.finance.vueGlobale}`);
  }

  getParCampagne(page = 1, limit = 20, search?: string): Observable<FinanceParCampagneResponse> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (search) params = params.set('search', search);
    return this.http.get<FinanceParCampagneResponse>(`${this.api}${environment.endpoints.finance.parCampagne}`, { params });
  }

  getTresorerie(dateDebut?: string, dateFin?: string): Observable<FinanceTresorerie> {
    let params = new HttpParams();
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin)   params = params.set('dateFin', dateFin);
    return this.http.get<FinanceTresorerie>(`${this.api}${environment.endpoints.finance.tresorerie}`, { params });
  }

  getReversements(page = 1, limit = 20, search?: string, statut?: string): Observable<FinanceReversementsResponse> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (search) params = params.set('search', search);
    if (statut) params = params.set('statut', statut);
    return this.http.get<FinanceReversementsResponse>(`${this.api}${environment.endpoints.finance.reversements}`, { params });
  }

  creerReversementInTouch(body: {
    marchand_id: string;
    montant: number;
    reference_intouch: string;
    methode?: string;
    notes?: string;
    preuve?: File | null;
  }): Observable<any> {
    const fd = new FormData();
    fd.append('marchand_id', body.marchand_id);
    fd.append('montant', String(body.montant));
    fd.append('reference_intouch', body.reference_intouch);
    if (body.methode) fd.append('methode', body.methode);
    if (body.notes) fd.append('notes', body.notes);
    if (body.preuve) fd.append('preuve', body.preuve, body.preuve.name);
    return this.http.post<any>(`${this.api}${environment.endpoints.finance.reversements}`, fd);
  }

  getJournal(page = 1, limit = 20, type?: string, search?: string, dateDebut?: string, dateFin?: string): Observable<any> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (type && type !== 'all') params = params.set('type', type);
    if (search) params = params.set('search', search);
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin) params = params.set('dateFin', dateFin);
    return this.http.get<any>(`${this.api}${environment.endpoints.finance.journal}`, { params });
  }

  updateStatutReversement(id: string, statut: 'complete' | 'echoue'): Observable<any> {
    return this.http.patch<any>(`${this.api}${environment.endpoints.finance.reversements}/${id}/statut`, { statut });
  }

  getAlertes(): Observable<FinanceAlertes> {
    return this.http.get<FinanceAlertes>(`${this.api}${environment.endpoints.finance.alertes}`);
  }
}
