import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { 
  Student, 
  AcademicRecord, 
  Certificate, 
  ApiResponse,
  DashboardStats
} from '../models/blockchain.model';
import { APP_CONFIG } from '../config/app.config';

@Injectable({
  providedIn: 'root'
})
export class BlockchainService {
  private apiUrl = APP_CONFIG.api.baseUrl;

  constructor(private http: HttpClient) {}

  // ============ Student APIs ============
  
  createStudent(studentData: any): Observable<ApiResponse<Student>> {
    return this.http.post<ApiResponse<Student>>(`${this.apiUrl}/students`, studentData);
  }

  getStudent(rollNumber: string): Observable<ApiResponse<Student>> {
    return this.http.get<ApiResponse<Student>>(`${this.apiUrl}/students/${rollNumber}`);
  }

  // Alias for getStudent to match verifier usage
  getStudentByRollNumber(rollNumber: string): Observable<ApiResponse<Student>> {
    return this.getStudent(rollNumber);
  }

  getAllStudents(): Observable<ApiResponse<Student[]>> {
    return this.http.get<ApiResponse<Student[]>>(`${this.apiUrl}/students/all`);
  }

  getStudentsByStatus(status: string): Observable<ApiResponse<Student[]>> {
    return this.http.get<ApiResponse<Student[]>>(`${this.apiUrl}/students/status/${status}`);
  }

  updateStudentStatus(rollNumber: string, newStatus: string, reason?: string): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/students/${rollNumber}/status`, {
      newStatus,
      reason
    });
  }

  updateStudentDepartment(rollNumber: string, newDepartment: string): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/students/${rollNumber}/department`, {
      newDepartment
    });
  }

  // ============ Department & Course APIs ============
  
  getStudentsByDepartment(department: string): Observable<ApiResponse<Student[]>> {
    return this.http.get<ApiResponse<Student[]>>(`${this.apiUrl}/department/${department}/students`);
  }

  getDepartmentCourses(departmentId: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/department/${departmentId}/courses`);
  }

  createDepartmentRecord(recordData: any): Observable<ApiResponse<AcademicRecord>> {
    return this.http.post<ApiResponse<AcademicRecord>>(`${this.apiUrl}/department/records`, recordData);
  }

  getDepartmentRecords(departmentId: string): Observable<ApiResponse<AcademicRecord[]>> {
    return this.http.get<ApiResponse<AcademicRecord[]>>(`${this.apiUrl}/department/records/${departmentId}`);
  }

  approveDepartmentRecord(recordId: string): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/department/records/${recordId}/status`, {});
  }

  // ============ Academic Record APIs ============
  
  createAcademicRecord(recordData: any): Observable<ApiResponse<AcademicRecord>> {
    return this.http.post<ApiResponse<AcademicRecord>>(`${this.apiUrl}/records`, recordData);
  }

  getAcademicRecord(recordID: string): Observable<ApiResponse<AcademicRecord>> {
    return this.http.get<ApiResponse<AcademicRecord>>(`${this.apiUrl}/records/${recordID}`);
  }

  getStudentRecords(rollNumber: string): Observable<ApiResponse<AcademicRecord[]>> {
    return this.http.get<ApiResponse<AcademicRecord[]>>(`${this.apiUrl}/records/student/${rollNumber}`);
  }

  getPendingRecords(): Observable<ApiResponse<AcademicRecord[]>> {
    return this.http.get<ApiResponse<AcademicRecord[]>>(`${this.apiUrl}/records/pending/all`);
  }

  getRecordsByDepartment(department: string): Observable<ApiResponse<AcademicRecord[]>> {
    return this.http.get<ApiResponse<AcademicRecord[]>>(`${this.apiUrl}/records/department/${department}`);
  }

  approveAcademicRecord(recordID: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/records/${recordID}/approve`, {});
  }

  // ============ Certificate APIs ============
  
  issueCertificate(certData: any): Observable<ApiResponse<Certificate>> {
    return this.http.post<ApiResponse<Certificate>>(`${this.apiUrl}/certificates`, certData);
  }

  getCertificate(certificateID: string): Observable<ApiResponse<Certificate>> {
    return this.http.get<ApiResponse<Certificate>>(`${this.apiUrl}/certificates/${certificateID}`);
  }

  getStudentCertificates(studentID: string): Observable<ApiResponse<Certificate[]>> {
    return this.http.get<ApiResponse<Certificate[]>>(`${this.apiUrl}/certificates/student/${studentID}`);
  }

  verifyCertificate(certificateID: string, pdfHash: string): Observable<ApiResponse<boolean>> {
    return this.http.post<ApiResponse<boolean>>(`${this.apiUrl}/certificates/verify`, {
      certificateID,
      pdfHash
    });
  }

  revokeCertificate(certificateID: string, reason: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/certificates/${certificateID}/revoke`, {
      reason
    });
  }

  // ============ Record Approval Workflow ============

  submitAcademicRecord(recordID: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/records/${recordID}/submit`, {});
  }

  deptApproveAcademicRecord(recordID: string, department?: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/records/${recordID}/dept-approve`, { department });
  }

  rejectAcademicRecord(recordID: string, reason: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/records/${recordID}/reject`, { reason });
  }

  resubmitAcademicRecord(recordID: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/records/${recordID}/resubmit`, {});
  }

  // ============ Transcript ============

  getStudentTranscript(rollNumber: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/students/${rollNumber}/transcript`);
  }

  // ============ Certificate Request Workflow (Blockchain) ============

  requestCertificate(data: { studentID: string; certType: string; reason: string }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/certificates/request`, data);
  }

  getCertificateRequests(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/certificates/requests`);
  }

  getCertificateRequest(requestId: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/certificates/requests/${requestId}`);
  }

  getCertificateRequestsByStudent(studentID: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/certificates/requests/student/${studentID}`);
  }

  recommendCertificateRequest(requestId: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/certificates/requests/${requestId}/recommend`, {});
  }

  approveCertificateRequest(requestId: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/certificates/requests/${requestId}/approve`, {});
  }

  rejectCertificateRequest(requestId: string, reason: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/certificates/requests/${requestId}/reject`, { reason });
  }

  logVerification(certificateID: string, verifierInfo: string, purpose: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/certificates/verify/log`, {
      certificateID, verifierInfo, purpose
    });
  }

  // ============ Audit Trails ============

  getStudentAuditTrail(rollNumber: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/audit/student/${rollNumber}`);
  }

  getRecordAuditTrail(recordID: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/audit/record/${recordID}`);
  }

  getCertificateAuditTrail(certificateID: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/audit/certificate/${certificateID}`);
  }

  // ============ Faculty APIs ============

  getFacultyProfile(facultyId: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/faculty/profile/${facultyId}`);
  }

  getAllFaculty(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/faculty/all`);
  }

  getFacultyByDepartment(department: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/faculty/department/${department}`);
  }

  getFacultyCourses(facultyId: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/faculty/${facultyId}/courses`);
  }

  getFacultyStudents(facultyId: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/faculty/${facultyId}/students`);
  }

  getFacultyRecords(facultyId: string): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/faculty/records/${facultyId}`);
  }

  // ============ Department Extra APIs ============

  updateDepartment(departmentId: string, data: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/department/${departmentId}`, data);
  }

  getCourseOffering(offeringId: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/department/courses/${offeringId}`);
  }

  updateCourseOffering(offeringId: string, isActive: boolean): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/department/courses/${offeringId}`, { isActive });
  }

  // ============ AI Agent APIs ============

  getAIAgents(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/ai/agents`);
  }

  aiQuery(question: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/query`, { question });
  }

  aiVerifyDocument(documentData: any, rollNumber: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/verify-document`, { documentData, rollNumber });
  }

  aiAnalyzeDocumentText(text: string, rollNumber?: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/analyze-document-text`, { text, rollNumber });
  }

  aiValidateRecord(recordID: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/validate-record`, { recordID });
  }

  aiBatchValidate(recordIDs: string[]): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/batch-validate`, { recordIDs });
  }

  aiAnomalyStudent(rollNumber: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/anomaly/student`, { rollNumber });
  }

  aiAnomalyDepartment(department: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/anomaly/department`, { department });
  }

  aiAnomalyAudit(entityType: string, entityId: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/anomaly/audit`, { entityType, entityId });
  }

  aiAnomalySystem(): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/anomaly/system`, {});
  }

  aiAdvise(rollNumber: string, question?: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/advise`, { rollNumber, question });
  }

  aiAnalyzePerformance(rollNumber: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/analyze-performance`, { rollNumber });
  }

  aiPredictOutcome(rollNumber: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/ai/predict-outcome`, { rollNumber });
  }

  // ============ Dashboard Stats ============

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<{ success: boolean; data: DashboardStats }>(`${this.apiUrl}/stats/dashboard`)
      .pipe(
        map(response => response.data),
        catchError(error => {
          console.error('Error fetching dashboard stats:', error);
          return of({
            totalStudents: 0,
            activeStudents: 0,
            pendingRecords: 0,
            certificatesIssued: 0
          });
        })
      );
  }
}
