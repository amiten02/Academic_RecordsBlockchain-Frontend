import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../core/services/auth.service';
import { BlockchainService } from '../../core/services/blockchain.service';
import { ConfirmDialogComponent } from '../admin/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-faculty-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatTabsModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule
  ],
  template: `
    <div class="dashboard-container">
      <div class="bg-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>

      <!-- Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <div class="logo-wrapper">
            <mat-icon class="dashboard-icon">school</mat-icon>
          </div>
          <div class="header-text">
            <h1>Faculty Dashboard</h1>
            <p class="welcome-text">
              <mat-icon class="welcome-icon">waving_hand</mat-icon>
              Welcome, <span class="user-name">{{currentUser?.name || currentUser?.userId}}</span>
              <span class="dept-badge" *ngIf="facultyProfile?.department">{{facultyProfile?.department}}</span>
            </p>
          </div>
        </div>
        <div class="header-actions">
          <button mat-raised-button class="ai-hub-btn" (click)="router.navigate(['/ai/dashboard'])">
            <mat-icon>psychology</mat-icon>
            AI Hub
          </button>
          <button mat-raised-button class="logout-btn" (click)="logout()">
            <mat-icon>logout</mat-icon>
            Logout
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-row" *ngIf="facultyProfile">
        <mat-card class="stat-card">
          <mat-icon>people</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{students.length}}</span>
            <span class="stat-label">Students</span>
          </div>
        </mat-card>
        <mat-card class="stat-card">
          <mat-icon>assignment</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{records.length}}</span>
            <span class="stat-label">Records</span>
          </div>
        </mat-card>
        <mat-card class="stat-card">
          <mat-icon>menu_book</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{courses.length}}</span>
            <span class="stat-label">Courses</span>
          </div>
        </mat-card>
      </div>

      <!-- Main Content -->
      <mat-card class="content-card">
        <mat-tab-group>
          <!-- Students Tab -->
          <mat-tab label="Department Students">
            <div class="tab-content">
              <div class="tab-header">
                <h2>Students in {{facultyProfile?.department || 'Department'}}</h2>
                <button mat-raised-button color="primary" (click)="loadStudents()">
                  <mat-icon>refresh</mat-icon> Refresh
                </button>
              </div>

              <div *ngIf="students.length === 0" class="empty-state">
                <mat-icon>people_outline</mat-icon>
                <p>No students found</p>
              </div>

              <table mat-table [dataSource]="students" class="data-table" *ngIf="students.length > 0">
                <ng-container matColumnDef="rollNumber">
                  <th mat-header-cell *matHeaderCellDef>Roll Number</th>
                  <td mat-cell *matCellDef="let s">{{s.rollNumber}}</td>
                </ng-container>
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Name</th>
                  <td mat-cell *matCellDef="let s">{{s.name}}</td>
                </ng-container>
                <ng-container matColumnDef="year">
                  <th mat-header-cell *matHeaderCellDef>Year</th>
                  <td mat-cell *matCellDef="let s">{{s.enrollmentYear}}</td>
                </ng-container>
                <ng-container matColumnDef="cgpa">
                  <th mat-header-cell *matHeaderCellDef>CGPA</th>
                  <td mat-cell *matCellDef="let s">{{s.currentCGPA || 'N/A'}}</td>
                </ng-container>
                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Status</th>
                  <td mat-cell *matCellDef="let s">
                    <span class="status-badge" [class.active]="s.status === 'ACTIVE'">{{s.status}}</span>
                  </td>
                </ng-container>
                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Actions</th>
                  <td mat-cell *matCellDef="let s">
                    <button mat-button color="primary" (click)="viewStudent(s)">
                      <mat-icon>visibility</mat-icon> View
                    </button>
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="studentColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: studentColumns;"></tr>
              </table>
            </div>
          </mat-tab>

          <!-- Records Tab -->
          <mat-tab label="Academic Records">
            <div class="tab-content">
              <div class="tab-header">
                <h2>Department Records</h2>
                <button mat-raised-button color="primary" (click)="loadRecords()">
                  <mat-icon>refresh</mat-icon> Refresh
                </button>
              </div>

              <div *ngIf="records.length === 0" class="empty-state">
                <mat-icon>assignment</mat-icon>
                <p>No records found</p>
              </div>

              <table mat-table [dataSource]="records" class="data-table" *ngIf="records.length > 0">
                <ng-container matColumnDef="recordId">
                  <th mat-header-cell *matHeaderCellDef>Record ID</th>
                  <td mat-cell *matCellDef="let r">{{r.recordId || r.recordID}}</td>
                </ng-container>
                <ng-container matColumnDef="studentId">
                  <th mat-header-cell *matHeaderCellDef>Student</th>
                  <td mat-cell *matCellDef="let r">{{r.studentId || r.rollNumber}}</td>
                </ng-container>
                <ng-container matColumnDef="semester">
                  <th mat-header-cell *matHeaderCellDef>Semester</th>
                  <td mat-cell *matCellDef="let r">{{r.semester}}</td>
                </ng-container>
                <ng-container matColumnDef="sgpa">
                  <th mat-header-cell *matHeaderCellDef>SGPA</th>
                  <td mat-cell *matCellDef="let r">{{r.sgpa || 'N/A'}}</td>
                </ng-container>
                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Status</th>
                  <td mat-cell *matCellDef="let r">
                    <span class="status-badge"
                      [class.approved]="r.status === 'APPROVED' || r.status === 'DEPT_APPROVED'"
                      [class.pending]="r.status === 'SUBMITTED'"
                      [class.rejected]="r.status === 'REJECTED'"
                      [class.draft]="r.status === 'DRAFT'">
                      {{r.status}}
                    </span>
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="recordColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: recordColumns;"></tr>
              </table>
            </div>
          </mat-tab>

          <!-- Courses Tab -->
          <mat-tab label="Courses">
            <div class="tab-content">
              <div class="tab-header">
                <h2>Department Courses</h2>
                <button mat-raised-button color="primary" (click)="loadCourses()">
                  <mat-icon>refresh</mat-icon> Refresh
                </button>
              </div>

              <div *ngIf="courses.length === 0" class="empty-state">
                <mat-icon>menu_book</mat-icon>
                <p>No courses found</p>
              </div>

              <table mat-table [dataSource]="courses" class="data-table" *ngIf="courses.length > 0">
                <ng-container matColumnDef="courseCode">
                  <th mat-header-cell *matHeaderCellDef>Code</th>
                  <td mat-cell *matCellDef="let c">{{c.courseCode}}</td>
                </ng-container>
                <ng-container matColumnDef="courseName">
                  <th mat-header-cell *matHeaderCellDef>Name</th>
                  <td mat-cell *matCellDef="let c">{{c.courseName}}</td>
                </ng-container>
                <ng-container matColumnDef="credits">
                  <th mat-header-cell *matHeaderCellDef>Credits</th>
                  <td mat-cell *matCellDef="let c">{{c.credits}}</td>
                </ng-container>
                <ng-container matColumnDef="semester">
                  <th mat-header-cell *matHeaderCellDef>Semester</th>
                  <td mat-cell *matCellDef="let c">{{c.semester}}</td>
                </ng-container>
                <ng-container matColumnDef="isActive">
                  <th mat-header-cell *matHeaderCellDef>Active</th>
                  <td mat-cell *matCellDef="let c">
                    <mat-icon [style.color]="c.isActive ? '#4caf50' : '#f44336'">
                      {{c.isActive ? 'check_circle' : 'cancel'}}
                    </mat-icon>
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="courseColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: courseColumns;"></tr>
              </table>
            </div>
          </mat-tab>

          <!-- Create Record Tab -->
          <mat-tab label="Create Record">
            <div class="tab-content">
              <div class="form-container">
                <h2>Create Academic Record</h2>
                <form #recordForm="ngForm" (ngSubmit)="createRecord()">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Student Roll Number</mat-label>
                    <input matInput [(ngModel)]="newRecord.rollNumber" name="rollNumber" required>
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Semester</mat-label>
                    <mat-select [(ngModel)]="newRecord.semester" name="semester" required>
                      <mat-option *ngFor="let sem of [1,2,3,4,5,6,7,8]" [value]="sem">Semester {{sem}}</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <h3>Courses</h3>
                  <div *ngFor="let course of newRecord.courses; let i = index" class="course-row">
                    <mat-form-field appearance="outline">
                      <mat-label>Course Code</mat-label>
                      <input matInput [(ngModel)]="course.courseCode" [name]="'code-'+i" required>
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Course Name</mat-label>
                      <input matInput [(ngModel)]="course.courseName" [name]="'name-'+i" required>
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Credits</mat-label>
                      <input matInput type="number" [(ngModel)]="course.credits" [name]="'credits-'+i" required>
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Grade</mat-label>
                      <mat-select [(ngModel)]="course.grade" [name]="'grade-'+i" required>
                        <mat-option value="S">S</mat-option>
                        <mat-option value="A">A</mat-option>
                        <mat-option value="B">B</mat-option>
                        <mat-option value="C">C</mat-option>
                        <mat-option value="D">D</mat-option>
                        <mat-option value="P">P</mat-option>
                        <mat-option value="U">U</mat-option>
                      </mat-select>
                    </mat-form-field>
                    <button mat-icon-button color="warn" type="button" (click)="removeCourse(i)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>

                  <button mat-button color="accent" type="button" (click)="addCourse()">
                    <mat-icon>add</mat-icon> Add Course
                  </button>

                  <div class="form-actions">
                    <button mat-raised-button color="primary" type="submit" [disabled]="!recordForm.valid || newRecord.courses.length === 0">
                      <mat-icon>save</mat-icon> Create Record
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-card>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      padding: 30px 20px;
      position: relative;
      overflow-x: hidden;
    }

    .bg-shapes { position: fixed; width: 100%; height: 100%; top: 0; left: 0; overflow: hidden; z-index: 0; pointer-events: none; }
    .shape { position: absolute; border-radius: 50%; background: rgba(255,255,255,0.08); animation: float 25s infinite ease-in-out; }
    .shape-1 { width: 400px; height: 400px; top: -150px; left: 10%; }
    .shape-2 { width: 250px; height: 250px; bottom: -100px; right: 15%; animation-delay: 8s; }
    .shape-3 { width: 180px; height: 180px; top: 50%; right: 8%; animation-delay: 16s; }
    @keyframes float { 0%,100% { transform: translate(0,0); } 33% { transform: translate(40px,-40px); } 66% { transform: translate(-30px,30px); } }

    .dashboard-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; position: relative; z-index: 1; flex-wrap: wrap; gap: 20px; }
    .header-content { display: flex; align-items: center; gap: 20px; }
    .logo-wrapper { width: 80px; height: 80px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(10px); }
    .dashboard-icon { font-size: 3rem !important; width: 3rem !important; height: 3rem !important; color: white; }
    .header-text h1 { margin: 0; font-size: 2.5rem; color: white; font-weight: 800; }
    .welcome-text { margin: 8px 0 0; color: white; font-size: 1.1rem; display: flex; align-items: center; gap: 8px; }
    .welcome-icon { font-size: 1.3rem !important; width: 1.3rem !important; height: 1.3rem !important; }
    .user-name { font-weight: 600; }
    .dept-badge { background: rgba(255,255,255,0.25); padding: 4px 12px; border-radius: 12px; font-size: 0.85rem; font-weight: 600; margin-left: 8px; }
    .header-actions { display: flex; gap: 12px; align-items: center; }
    .ai-hub-btn { background: linear-gradient(135deg, #7c3aed, #6d28d9) !important; color: white !important; border-radius: 12px !important; padding: 0 24px !important; height: 48px !important; font-weight: 600 !important; box-shadow: 0 4px 16px rgba(124,58,237,0.3) !important; transition: all 0.3s ease !important; }
    .ai-hub-btn:hover { box-shadow: 0 6px 20px rgba(124,58,237,0.5) !important; transform: translateY(-1px); }
    .logout-btn { background: rgba(244,67,54,0.9) !important; color: white !important; border-radius: 12px !important; padding: 0 24px !important; height: 48px !important; font-weight: 600 !important; }

    .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; position: relative; z-index: 1; }
    .stat-card { display: flex; align-items: center; gap: 16px; padding: 24px !important; border-radius: 16px !important; background: rgba(255,255,255,0.95) !important; }
    .stat-card mat-icon { font-size: 2.5rem !important; width: 2.5rem !important; height: 2.5rem !important; color: #11998e; }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 2rem; font-weight: 800; color: #1a1a1a; }
    .stat-label { font-size: 0.9rem; color: #666; font-weight: 500; }

    .content-card { border-radius: 24px !important; box-shadow: 0 8px 32px rgba(0,0,0,0.15) !important; overflow: hidden; position: relative; z-index: 1; background: white !important; }
    .tab-content { padding: 32px; }
    .tab-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
    .tab-header h2 { margin: 0; font-size: 1.6rem; font-weight: 700; color: #1a1a1a; }

    .data-table { width: 100%; }
    ::ng-deep .mat-mdc-header-row { background: linear-gradient(to right, #f8f9fa, #f0f0f0) !important; }
    ::ng-deep .mat-mdc-header-cell { font-weight: 700 !important; font-size: 0.85rem !important; text-transform: uppercase; letter-spacing: 0.5px; }
    ::ng-deep .mat-mdc-row:hover { background: #f8f9fa !important; }

    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 10px; font-size: 0.8rem; font-weight: 600; }
    .status-badge.active { background: #C8E6C9; color: #2E7D32; }
    .status-badge.approved { background: #C8E6C9; color: #2E7D32; }
    .status-badge.pending { background: #FFF3E0; color: #F57C00; }
    .status-badge.rejected { background: #FFEBEE; color: #C62828; }
    .status-badge.draft { background: #E0E0E0; color: #616161; }

    .empty-state { text-align: center; padding: 60px 20px; background: #f8f9fa; border-radius: 16px; }
    .empty-state mat-icon { font-size: 4rem !important; width: 4rem !important; height: 4rem !important; color: #ccc; }
    .empty-state p { color: #999; font-size: 1rem; }

    .form-container { max-width: 800px; margin: 0 auto; }
    .form-container h2 { margin: 0 0 24px; font-size: 1.6rem; font-weight: 700; }
    .form-container h3 { margin: 24px 0 16px; font-size: 1.2rem; font-weight: 600; }
    .full-width { width: 100%; margin-bottom: 16px; }
    .course-row { display: grid; grid-template-columns: 1fr 2fr 80px 100px auto; gap: 12px; margin-bottom: 12px; padding: 16px; background: #f8f9fa; border-radius: 12px; align-items: start; }
    .form-actions { margin-top: 24px; padding-top: 20px; border-top: 2px solid #e0e0e0; }

    @media (max-width: 768px) {
      .dashboard-container { padding: 16px; }
      .header-text h1 { font-size: 1.8rem; }
      .tab-content { padding: 20px; }
      .course-row { grid-template-columns: 1fr; }
    }
  `]
})
export class FacultyDashboardComponent implements OnInit {
  currentUser = this.authService.currentUser;
  facultyProfile: any = null;
  students: any[] = [];
  records: any[] = [];
  courses: any[] = [];

  studentColumns = ['rollNumber', 'name', 'year', 'cgpa', 'status', 'actions'];
  recordColumns = ['recordId', 'studentId', 'semester', 'sgpa', 'status'];
  courseColumns = ['courseCode', 'courseName', 'credits', 'semester', 'isActive'];

  newRecord: any = {
    rollNumber: '',
    semester: 1,
    courses: []
  };

  constructor(
    private authService: AuthService,
    private blockchainService: BlockchainService,
    public router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadFacultyProfile();
    this.addCourse();
  }

  loadFacultyProfile(): void {
    const facultyId = this.currentUser?.userId || '';
    this.blockchainService.getFacultyProfile(facultyId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.facultyProfile = response.data;
          this.loadStudents();
          this.loadRecords();
          this.loadCourses();
        }
      },
      error: () => {
        // If profile not found, try loading by department from user
        this.facultyProfile = { department: this.currentUser?.department || 'CSE' };
        this.loadStudents();
        this.loadRecords();
        this.loadCourses();
      }
    });
  }

  loadStudents(): void {
    const facultyId = this.currentUser?.userId || '';
    this.blockchainService.getFacultyStudents(facultyId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.students = Array.isArray(response.data) ? response.data : (response.data as any).students || [];
        }
      },
      error: () => { this.students = []; }
    });
  }

  loadRecords(): void {
    const facultyId = this.currentUser?.userId || '';
    this.blockchainService.getFacultyRecords(facultyId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.records = Array.isArray(response.data) ? response.data : [];
        }
      },
      error: () => { this.records = []; }
    });
  }

  loadCourses(): void {
    const facultyId = this.currentUser?.userId || '';
    this.blockchainService.getFacultyCourses(facultyId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.courses = Array.isArray(response.data) ? response.data : [];
        }
      },
      error: () => { this.courses = []; }
    });
  }

  viewStudent(student: any): void {
    this.router.navigate(['/faculty/students', student.rollNumber]);
  }

  addCourse(): void {
    this.newRecord.courses.push({ courseCode: '', courseName: '', credits: 4, grade: 'A' });
  }

  removeCourse(index: number): void {
    this.newRecord.courses.splice(index, 1);
  }

  createRecord(): void {
    if (!this.newRecord.rollNumber || this.newRecord.courses.length === 0) return;

    const year = new Date().getFullYear();
    const dept = this.facultyProfile?.department || this.currentUser?.department || 'CSE';
    const recordID = `${dept}-${this.newRecord.rollNumber}-SEM${this.newRecord.semester}-${year}`;

    const recordData = {
      recordID,
      rollNumber: this.newRecord.rollNumber,
      semester: this.newRecord.semester,
      year: year.toString(),
      department: dept,
      courses: this.newRecord.courses
    };

    this.blockchainService.createAcademicRecord(recordData).subscribe({
      next: (response) => {
        if (response.success) {
          this.dialog.open(ConfirmDialogComponent, {
            width: '450px',
            data: {
              type: 'success',
              title: 'Record Created!',
              message: `Academic record ${recordID} created on blockchain.`,
              confirmText: 'OK',
              confirmIcon: 'check_circle',
              confirmColor: 'primary'
            }
          });
          this.newRecord = { rollNumber: '', semester: 1, courses: [] };
          this.addCourse();
          this.loadRecords();
        }
      },
      error: (error) => {
        this.dialog.open(ConfirmDialogComponent, {
          width: '450px',
          data: {
            type: 'error',
            title: 'Error',
            message: error.error?.message || 'Failed to create record',
            confirmText: 'OK',
            confirmIcon: 'close',
            confirmColor: 'warn'
          }
        });
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
