import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BlockchainService } from '../../core/services/blockchain.service';
import { AuthService } from '../../core/services/auth.service';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  loading?: boolean;
  rawData?: any;
}

@Component({
  selector: 'app-ai-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="ai-dashboard">
      <!-- Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <div class="title-section">
            <h1>AI Agents Hub</h1>
            <p>Powered by Google Gemini — Intelligent Academic Records Analysis</p>
          </div>
          <div class="header-actions">
            <button class="btn-back" (click)="goBack()">Back to Dashboard</button>
          </div>
        </div>
      </div>

      <!-- Agent Cards -->
      <div class="agents-grid">
        <div class="agent-card" *ngFor="let agent of agents"
             [class.active]="activeAgent === agent.id"
             (click)="selectAgent(agent.id)">
          <div class="agent-icon" [style.background]="agent.gradient">
            <span>{{ agent.emoji }}</span>
          </div>
          <div class="agent-info">
            <h3>{{ agent.name }}</h3>
            <p>{{ agent.description }}</p>
          </div>
          <div class="agent-status" [class.active]="activeAgent === agent.id">
            {{ activeAgent === agent.id ? 'Active' : 'Select' }}
          </div>
        </div>
      </div>

      <!-- Agent Workspace -->
      <div class="workspace" *ngIf="activeAgent">

        <!-- 1. Natural Language Query Agent -->
        <div class="agent-workspace" *ngIf="activeAgent === 'natural-language'">
          <div class="workspace-header">
            <h2>Ask Anything About Academic Records</h2>
            <p>Type a question in plain English and get answers from the blockchain</p>
          </div>
          <div class="chat-container" #chatContainer>
            <div class="chat-messages">
              <div *ngFor="let msg of chatMessages"
                   class="chat-message" [class]="msg.role">
                <div class="message-avatar">
                  {{ msg.role === 'user' ? '👤' : '🤖' }}
                </div>
                <div class="message-content">
                  <div class="message-text" [innerHTML]="formatMarkdown(msg.content)"></div>
                  <div class="message-time">{{ msg.timestamp | date:'shortTime' }}</div>
                  <div class="loading-dots" *ngIf="msg.loading">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="chat-input-container">
            <div class="quick-queries">
              <button *ngFor="let q of quickQueries" (click)="askQuestion(q)" class="quick-query">
                {{ q }}
              </button>
            </div>
            <div class="chat-input">
              <input type="text" [(ngModel)]="currentQuestion"
                     (keyup.enter)="askQuestion(currentQuestion)"
                     placeholder="Ask about students, records, certificates..."
                     [disabled]="isProcessing">
              <button (click)="askQuestion(currentQuestion)" [disabled]="isProcessing || !currentQuestion">
                {{ isProcessing ? '...' : 'Send' }}
              </button>
            </div>
          </div>
        </div>

        <!-- 2. Document Verification Agent -->
        <div class="agent-workspace" *ngIf="activeAgent === 'document-verification'">
          <div class="workspace-header">
            <h2>Document Verification</h2>
            <p>Verify academic documents against blockchain records</p>
          </div>
          <div class="form-section">
            <div class="form-group">
              <label>Student Roll Number</label>
              <input type="text" [(ngModel)]="verifyRollNumber" placeholder="e.g., CS21B001">
            </div>
            <div class="form-group">
              <label>Document Text (paste transcript/marksheet content)</label>
              <textarea [(ngModel)]="documentText" rows="8"
                        placeholder="Paste the text content of the document here..."></textarea>
            </div>
            <div class="form-actions">
              <button class="btn-primary" (click)="verifyDocument()" [disabled]="isProcessing || !verifyRollNumber || !documentText">
                {{ isProcessing ? 'Analyzing...' : 'Verify Document' }}
              </button>
            </div>
          </div>
          <div class="result-section" *ngIf="verificationResult">
            <div class="result-header" [class]="'verdict-' + verificationResult.verdict?.toLowerCase()">
              <h3>Verdict: {{ verificationResult.verdict }}</h3>
              <span class="confidence">Confidence: {{ (verificationResult.confidence * 100).toFixed(0) }}%</span>
            </div>
            <p class="result-summary">{{ verificationResult.summary }}</p>
            <div class="discrepancies" *ngIf="verificationResult.discrepancies?.length > 0">
              <h4>Discrepancies Found:</h4>
              <div *ngFor="let d of verificationResult.discrepancies" class="discrepancy-item" [class]="'severity-' + d.severity">
                <strong>{{ d.field }}</strong>: Document says "{{ d.submitted }}" but blockchain shows "{{ d.blockchain }}"
                <span class="severity-badge">{{ d.severity }}</span>
              </div>
            </div>
            <div class="recommendations" *ngIf="verificationResult.recommendations?.length > 0">
              <h4>Recommendations:</h4>
              <ul>
                <li *ngFor="let r of verificationResult.recommendations">{{ r }}</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- 3. Smart Approval Agent -->
        <div class="agent-workspace" *ngIf="activeAgent === 'approval-workflow'">
          <div class="workspace-header">
            <h2>Smart Record Validation</h2>
            <p>AI-powered validation before approval decisions</p>
          </div>
          <div class="form-section">
            <div class="form-group">
              <label>Record ID</label>
              <input type="text" [(ngModel)]="validateRecordId" placeholder="e.g., CSE-CS21B001-SEM1-2024">
            </div>
            <div class="form-actions">
              <button class="btn-primary" (click)="validateRecord()" [disabled]="isProcessing || !validateRecordId">
                {{ isProcessing ? 'Validating...' : 'Validate Record' }}
              </button>
            </div>
          </div>
          <div class="result-section" *ngIf="validationResult">
            <div class="result-header" [class]="'verdict-' + validationResult.recommendation?.toLowerCase().replace('_', '-')">
              <h3>{{ validationResult.recommendation }}</h3>
              <span class="confidence">Score: {{ validationResult.validationScore }}/100</span>
            </div>
            <p class="result-summary">{{ validationResult.summary }}</p>
            <div class="validation-checks" *ngIf="validationResult.checks?.length > 0">
              <h4>Validation Checks:</h4>
              <div *ngFor="let c of validationResult.checks" class="check-item" [class]="'check-' + c.status">
                <span class="check-icon">{{ c.status === 'pass' ? '✅' : c.status === 'warn' ? '⚠️' : '❌' }}</span>
                <strong>{{ c.check }}</strong>: {{ c.details }}
              </div>
            </div>
            <div class="anomalies" *ngIf="validationResult.anomalies?.length > 0">
              <h4>Anomalies:</h4>
              <ul>
                <li *ngFor="let a of validationResult.anomalies">{{ a }}</li>
              </ul>
            </div>
            <div class="auto-approve" *ngIf="validationResult.autoApprovable">
              <span>This record is eligible for auto-approval</span>
            </div>
          </div>
        </div>

        <!-- 4. Anomaly Detection Agent -->
        <div class="agent-workspace" *ngIf="activeAgent === 'anomaly-detection'">
          <div class="workspace-header">
            <h2>Anomaly Detection</h2>
            <p>Detect suspicious patterns and potential fraud</p>
          </div>
          <div class="anomaly-tabs">
            <button [class.active]="anomalyTab === 'student'" (click)="anomalyTab = 'student'">Student Scan</button>
            <button [class.active]="anomalyTab === 'department'" (click)="anomalyTab = 'department'">Department Scan</button>
            <button [class.active]="anomalyTab === 'system'" (click)="anomalyTab = 'system'">System-Wide</button>
          </div>

          <div class="form-section" *ngIf="anomalyTab === 'student'">
            <div class="form-group">
              <label>Student Roll Number</label>
              <input type="text" [(ngModel)]="anomalyRollNumber" placeholder="e.g., CS21B001">
            </div>
            <button class="btn-primary" (click)="scanStudentAnomaly()" [disabled]="isProcessing || !anomalyRollNumber">
              {{ isProcessing ? 'Scanning...' : 'Scan Student' }}
            </button>
          </div>

          <div class="form-section" *ngIf="anomalyTab === 'department'">
            <div class="form-group">
              <label>Department</label>
              <select [(ngModel)]="anomalyDepartment">
                <option value="">Select department</option>
                <option *ngFor="let d of departments" [value]="d">{{ d }}</option>
              </select>
            </div>
            <button class="btn-primary" (click)="scanDepartmentAnomaly()" [disabled]="isProcessing || !anomalyDepartment">
              {{ isProcessing ? 'Scanning...' : 'Scan Department' }}
            </button>
          </div>

          <div class="form-section" *ngIf="anomalyTab === 'system'">
            <button class="btn-primary" (click)="scanSystemAnomaly()" [disabled]="isProcessing">
              {{ isProcessing ? 'Scanning...' : 'Run System-Wide Scan' }}
            </button>
          </div>

          <div class="result-section" *ngIf="anomalyResult">
            <div class="risk-meter">
              <div class="risk-label">Risk Score</div>
              <div class="risk-bar">
                <div class="risk-fill" [style.width.%]="anomalyResult.riskScore"
                     [class.risk-low]="anomalyResult.riskScore < 30"
                     [class.risk-medium]="anomalyResult.riskScore >= 30 && anomalyResult.riskScore < 70"
                     [class.risk-high]="anomalyResult.riskScore >= 70">
                  {{ anomalyResult.riskScore }}%
                </div>
              </div>
            </div>
            <p class="result-summary">{{ anomalyResult.summary }}</p>
            <div class="anomaly-list" *ngIf="anomalyResult.anomalies?.length > 0">
              <h4>Detected Anomalies:</h4>
              <div *ngFor="let a of anomalyResult.anomalies" class="anomaly-item" [class]="'severity-' + a.severity">
                <div class="anomaly-header">
                  <span class="anomaly-type">{{ a.type }}</span>
                  <span class="severity-badge" [class]="'severity-' + a.severity">{{ a.severity }}</span>
                </div>
                <p>{{ a.description }}</p>
                <div class="evidence" *ngIf="a.evidence?.length > 0">
                  <strong>Evidence:</strong>
                  <ul><li *ngFor="let e of a.evidence">{{ e }}</li></ul>
                </div>
                <div class="action">Action: {{ a.recommendedAction }}</div>
              </div>
            </div>
            <div class="no-anomalies" *ngIf="!anomalyResult.anomalies?.length">
              <span>No anomalies detected. All clear!</span>
            </div>
          </div>
        </div>

        <!-- 5. Student Advisory Agent -->
        <div class="agent-workspace" *ngIf="activeAgent === 'student-advisory'">
          <div class="workspace-header">
            <h2>Academic Advisor</h2>
            <p>AI-powered personalized academic guidance</p>
          </div>
          <div class="advisory-tabs">
            <button [class.active]="advisoryTab === 'advice'" (click)="advisoryTab = 'advice'">Get Advice</button>
            <button [class.active]="advisoryTab === 'performance'" (click)="advisoryTab = 'performance'">Performance Analysis</button>
            <button [class.active]="advisoryTab === 'predict'" (click)="advisoryTab = 'predict'">Predict Outcome</button>
          </div>

          <div class="form-section">
            <div class="form-group">
              <label>Student Roll Number</label>
              <input type="text" [(ngModel)]="advisoryRollNumber" placeholder="e.g., CS21B001">
            </div>
            <div class="form-group" *ngIf="advisoryTab === 'advice'">
              <label>Question (optional)</label>
              <input type="text" [(ngModel)]="advisoryQuestion"
                     placeholder="e.g., Should I take electives from ECE department?">
            </div>
            <button class="btn-primary" (click)="runAdvisory()" [disabled]="isProcessing || !advisoryRollNumber">
              {{ isProcessing ? 'Analyzing...' : advisoryTab === 'advice' ? 'Get Advice' : advisoryTab === 'performance' ? 'Analyze Performance' : 'Predict Outcome' }}
            </button>
          </div>

          <!-- Advice Result -->
          <div class="result-section advice-result" *ngIf="advisoryTab === 'advice' && adviceResult">
            <div class="advice-content" [innerHTML]="formatMarkdown(adviceResult)"></div>
          </div>

          <!-- Performance Analysis Result -->
          <div class="result-section" *ngIf="advisoryTab === 'performance' && performanceResult">
            <div class="performance-header">
              <div class="assessment" [class]="'assessment-' + performanceResult.overallAssessment">
                {{ performanceResult.overallAssessment?.replace('_', ' ') | uppercase }}
              </div>
              <div class="trend" [class]="'trend-' + performanceResult.trend">
                Trend: {{ performanceResult.trend }}
                {{ performanceResult.trend === 'improving' ? '📈' : performanceResult.trend === 'declining' ? '📉' : '➡️' }}
              </div>
            </div>
            <div class="graduation-status" *ngIf="performanceResult.graduationEligibility">
              <h4>Graduation Eligibility</h4>
              <div class="grad-stats">
                <span>Credits: {{ performanceResult.graduationEligibility.creditsCompleted }}/{{ performanceResult.graduationEligibility.creditsRequired }}</span>
                <span>Projected CGPA: {{ performanceResult.graduationEligibility.projectedCGPA }}</span>
                <span [class.eligible]="performanceResult.graduationEligibility.eligible"
                      [class.not-eligible]="!performanceResult.graduationEligibility.eligible">
                  {{ performanceResult.graduationEligibility.eligible ? 'Eligible' : 'Not Yet Eligible' }}
                </span>
              </div>
            </div>
            <div class="strengths-weaknesses">
              <div class="sw-column">
                <h4>Strengths</h4>
                <ul><li *ngFor="let s of performanceResult.strengths">{{ s }}</li></ul>
              </div>
              <div class="sw-column">
                <h4>Areas for Improvement</h4>
                <ul><li *ngFor="let w of performanceResult.weaknesses">{{ w }}</li></ul>
              </div>
            </div>
            <div class="recommendations-list" *ngIf="performanceResult.recommendations?.length > 0">
              <h4>Recommendations</h4>
              <div *ngFor="let r of performanceResult.recommendations" class="rec-item" [class]="'priority-' + r.priority">
                <span class="rec-priority">{{ r.priority }}</span>
                <span class="rec-category">{{ r.category }}</span>
                {{ r.advice }}
              </div>
            </div>
          </div>

          <!-- Prediction Result -->
          <div class="result-section" *ngIf="advisoryTab === 'predict' && predictionResult">
            <div class="prediction-grid">
              <div class="pred-card">
                <div class="pred-label">Projected CGPA</div>
                <div class="pred-value">{{ predictionResult.projectedCGPA }}</div>
              </div>
              <div class="pred-card">
                <div class="pred-label">Graduation Likelihood</div>
                <div class="pred-value" [class]="'likelihood-' + predictionResult.graduationLikelihood">
                  {{ predictionResult.graduationLikelihood }}
                </div>
              </div>
              <div class="pred-card">
                <div class="pred-label">Est. Graduation</div>
                <div class="pred-value">{{ predictionResult.estimatedGraduationDate }}</div>
              </div>
              <div class="pred-card">
                <div class="pred-label">Honors Eligible</div>
                <div class="pred-value">{{ predictionResult.honorsEligible ? 'Yes' : 'No' }}</div>
              </div>
            </div>
            <div class="factors" *ngIf="predictionResult.riskFactors?.length > 0">
              <h4>Risk Factors</h4>
              <ul><li *ngFor="let r of predictionResult.riskFactors">{{ r }}</li></ul>
            </div>
            <div class="factors" *ngIf="predictionResult.careerPathSuggestions?.length > 0">
              <h4>Career Path Suggestions</h4>
              <ul><li *ngFor="let c of predictionResult.careerPathSuggestions">{{ c }}</li></ul>
            </div>
          </div>
        </div>

        <!-- Error Display -->
        <div class="error-banner" *ngIf="errorMessage">
          <span>{{ errorMessage }}</span>
          <button (click)="errorMessage = ''">Dismiss</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ai-dashboard { min-height: 100vh; background: #0f0f23; color: #e0e0e0; font-family: 'Segoe UI', sans-serif; }

    .dashboard-header { background: linear-gradient(135deg, #1a1a3e 0%, #2d1b69 50%, #1e3a5f 100%); padding: 24px 32px; border-bottom: 2px solid #7c3aed; }
    .header-content { display: flex; justify-content: space-between; align-items: center; max-width: 1400px; margin: 0 auto; }
    .title-section h1 { margin: 0; font-size: 28px; background: linear-gradient(90deg, #a78bfa, #60a5fa, #34d399); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .title-section p { margin: 4px 0 0; color: #94a3b8; font-size: 14px; }
    .btn-back { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: #e0e0e0; padding: 8px 16px; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
    .btn-back:hover { background: rgba(255,255,255,0.2); }

    .agents-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; padding: 24px 32px; max-width: 1400px; margin: 0 auto; }
    .agent-card { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 16px; display: flex; align-items: center; gap: 12px; cursor: pointer; transition: all 0.3s; }
    .agent-card:hover { background: rgba(255,255,255,0.08); transform: translateY(-2px); }
    .agent-card.active { border-color: #7c3aed; background: rgba(124,58,237,0.15); box-shadow: 0 0 20px rgba(124,58,237,0.2); }
    .agent-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }
    .agent-info h3 { margin: 0; font-size: 14px; color: #fff; }
    .agent-info p { margin: 4px 0 0; font-size: 11px; color: #94a3b8; line-height: 1.3; }
    .agent-status { margin-left: auto; font-size: 11px; padding: 4px 10px; border-radius: 12px; background: rgba(255,255,255,0.1); color: #94a3b8; }
    .agent-status.active { background: #7c3aed; color: white; }

    .workspace { max-width: 1400px; margin: 0 auto; padding: 0 32px 32px; }
    .agent-workspace { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 24px; }
    .workspace-header { margin-bottom: 20px; }
    .workspace-header h2 { margin: 0; font-size: 20px; color: #fff; }
    .workspace-header p { margin: 4px 0 0; color: #94a3b8; font-size: 13px; }

    /* Chat styles */
    .chat-container { height: 400px; overflow-y: auto; background: rgba(0,0,0,0.3); border-radius: 12px; padding: 16px; margin-bottom: 16px; }
    .chat-message { display: flex; gap: 12px; margin-bottom: 16px; }
    .chat-message.user { flex-direction: row-reverse; }
    .message-avatar { width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
    .message-content { max-width: 75%; background: rgba(255,255,255,0.08); border-radius: 12px; padding: 12px 16px; }
    .chat-message.user .message-content { background: rgba(124,58,237,0.3); }
    .message-text { font-size: 14px; line-height: 1.6; white-space: pre-wrap; }
    .message-text strong { color: #a78bfa; }
    .message-time { font-size: 10px; color: #64748b; margin-top: 4px; }
    .loading-dots { display: flex; gap: 4px; padding: 8px 0; }
    .loading-dots span { width: 8px; height: 8px; border-radius: 50%; background: #7c3aed; animation: bounce 1.4s infinite ease-in-out both; }
    .loading-dots span:nth-child(1) { animation-delay: -0.32s; }
    .loading-dots span:nth-child(2) { animation-delay: -0.16s; }
    @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }

    .chat-input-container { }
    .quick-queries { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .quick-query { background: rgba(124,58,237,0.2); border: 1px solid rgba(124,58,237,0.3); color: #c4b5fd; padding: 6px 14px; border-radius: 20px; font-size: 12px; cursor: pointer; transition: all 0.2s; }
    .quick-query:hover { background: rgba(124,58,237,0.4); }
    .chat-input { display: flex; gap: 8px; }
    .chat-input input { flex: 1; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 12px; padding: 12px 16px; color: #e0e0e0; font-size: 14px; outline: none; }
    .chat-input input:focus { border-color: #7c3aed; }
    .chat-input button { background: #7c3aed; border: none; color: white; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.2s; }
    .chat-input button:hover:not(:disabled) { background: #6d28d9; }
    .chat-input button:disabled { opacity: 0.5; cursor: not-allowed; }

    /* Form styles */
    .form-section { margin-bottom: 20px; }
    .form-group { margin-bottom: 16px; }
    .form-group label { display: block; font-size: 13px; color: #94a3b8; margin-bottom: 6px; font-weight: 500; }
    .form-group input, .form-group textarea, .form-group select { width: 100%; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 8px; padding: 10px 14px; color: #e0e0e0; font-size: 14px; outline: none; box-sizing: border-box; }
    .form-group input:focus, .form-group textarea:focus, .form-group select:focus { border-color: #7c3aed; }
    .form-group textarea { resize: vertical; font-family: inherit; }
    .form-group select { cursor: pointer; }
    .form-group select option { background: #1a1a3e; }
    .form-actions { margin-top: 16px; }
    .btn-primary { background: linear-gradient(135deg, #7c3aed, #6d28d9); border: none; color: white; padding: 10px 24px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 600; transition: all 0.2s; }
    .btn-primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 15px rgba(124,58,237,0.4); }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

    /* Result styles */
    .result-section { background: rgba(255,255,255,0.05); border-radius: 12px; padding: 20px; margin-top: 20px; border: 1px solid rgba(255,255,255,0.08); }
    .result-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-radius: 8px; margin-bottom: 12px; }
    .result-header h3 { margin: 0; font-size: 18px; }
    .confidence { font-size: 14px; font-weight: 600; }
    .verdict-verified, .verdict-approve { background: rgba(34,197,94,0.2); color: #4ade80; }
    .verdict-suspicious, .verdict-flag-for-review { background: rgba(251,191,36,0.2); color: #fbbf24; }
    .verdict-mismatch, .verdict-reject { background: rgba(239,68,68,0.2); color: #f87171; }
    .result-summary { color: #cbd5e1; font-size: 14px; line-height: 1.6; margin: 8px 0; }

    .discrepancy-item, .check-item, .anomaly-item { background: rgba(0,0,0,0.2); border-radius: 8px; padding: 12px; margin: 8px 0; border-left: 3px solid; }
    .severity-high, .severity-critical { border-left-color: #ef4444; }
    .severity-medium { border-left-color: #f59e0b; }
    .severity-low { border-left-color: #3b82f6; }
    .severity-badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; text-transform: uppercase; }
    .severity-badge.severity-critical { background: rgba(239,68,68,0.3); color: #f87171; }
    .severity-badge.severity-high { background: rgba(239,68,68,0.2); color: #f87171; }
    .severity-badge.severity-medium { background: rgba(245,158,11,0.2); color: #fbbf24; }
    .severity-badge.severity-low { background: rgba(59,130,246,0.2); color: #60a5fa; }

    .check-pass { border-left-color: #22c55e; }
    .check-warn { border-left-color: #f59e0b; }
    .check-fail { border-left-color: #ef4444; }
    .check-icon { margin-right: 8px; }

    .auto-approve { background: rgba(34,197,94,0.15); border: 1px solid rgba(34,197,94,0.3); border-radius: 8px; padding: 12px; text-align: center; color: #4ade80; font-weight: 600; margin-top: 12px; }

    /* Anomaly styles */
    .anomaly-tabs, .advisory-tabs { display: flex; gap: 8px; margin-bottom: 16px; }
    .anomaly-tabs button, .advisory-tabs button { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.1); color: #94a3b8; padding: 8px 20px; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
    .anomaly-tabs button.active, .advisory-tabs button.active { background: #7c3aed; color: white; border-color: #7c3aed; }

    .risk-meter { margin-bottom: 16px; }
    .risk-label { font-size: 13px; color: #94a3b8; margin-bottom: 6px; }
    .risk-bar { background: rgba(255,255,255,0.1); border-radius: 8px; height: 32px; overflow: hidden; }
    .risk-fill { height: 100%; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; transition: width 0.5s; min-width: 50px; }
    .risk-low { background: linear-gradient(90deg, #22c55e, #4ade80); color: #052e16; }
    .risk-medium { background: linear-gradient(90deg, #f59e0b, #fbbf24); color: #451a03; }
    .risk-high { background: linear-gradient(90deg, #ef4444, #f87171); color: #450a0a; }

    .anomaly-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .anomaly-type { font-size: 12px; font-weight: 600; color: #a78bfa; text-transform: uppercase; letter-spacing: 0.5px; }
    .anomaly-item p { margin: 4px 0 8px; font-size: 13px; color: #cbd5e1; }
    .evidence { font-size: 12px; color: #94a3b8; }
    .evidence ul { margin: 4px 0; padding-left: 20px; }
    .action { font-size: 12px; color: #60a5fa; margin-top: 8px; font-style: italic; }
    .no-anomalies { text-align: center; padding: 24px; color: #4ade80; font-size: 16px; }

    /* Advisory styles */
    .advice-content { font-size: 14px; line-height: 1.8; color: #cbd5e1; }
    .advice-content h1, .advice-content h2, .advice-content h3 { color: #a78bfa; }
    .advice-content ul, .advice-content ol { padding-left: 20px; }
    .advice-content li { margin: 4px 0; }

    .performance-header { display: flex; gap: 16px; margin-bottom: 16px; }
    .assessment { padding: 8px 20px; border-radius: 8px; font-weight: 700; font-size: 16px; }
    .assessment-excellent { background: rgba(34,197,94,0.2); color: #4ade80; }
    .assessment-good { background: rgba(59,130,246,0.2); color: #60a5fa; }
    .assessment-average { background: rgba(251,191,36,0.2); color: #fbbf24; }
    .assessment-below_average, .assessment-at_risk { background: rgba(239,68,68,0.2); color: #f87171; }
    .trend { padding: 8px 20px; border-radius: 8px; display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.08); }
    .trend-improving { color: #4ade80; }
    .trend-declining { color: #f87171; }
    .trend-stable { color: #fbbf24; }

    .graduation-status { background: rgba(0,0,0,0.2); border-radius: 8px; padding: 16px; margin-bottom: 16px; }
    .graduation-status h4 { margin: 0 0 8px; color: #a78bfa; }
    .grad-stats { display: flex; gap: 16px; flex-wrap: wrap; }
    .grad-stats span { background: rgba(255,255,255,0.08); padding: 6px 14px; border-radius: 6px; font-size: 13px; }
    .eligible { color: #4ade80; border: 1px solid rgba(34,197,94,0.3); }
    .not-eligible { color: #f87171; border: 1px solid rgba(239,68,68,0.3); }

    .strengths-weaknesses { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
    .sw-column h4 { margin: 0 0 8px; color: #a78bfa; }
    .sw-column ul { margin: 0; padding-left: 20px; }
    .sw-column li { margin: 4px 0; font-size: 13px; color: #cbd5e1; }

    .rec-item { background: rgba(0,0,0,0.2); border-radius: 6px; padding: 10px 14px; margin: 6px 0; font-size: 13px; display: flex; align-items: flex-start; gap: 8px; }
    .rec-priority, .rec-category { font-size: 10px; padding: 2px 8px; border-radius: 4px; font-weight: 600; text-transform: uppercase; flex-shrink: 0; }
    .priority-high .rec-priority { background: rgba(239,68,68,0.2); color: #f87171; }
    .priority-medium .rec-priority { background: rgba(245,158,11,0.2); color: #fbbf24; }
    .priority-low .rec-priority { background: rgba(59,130,246,0.2); color: #60a5fa; }
    .rec-category { background: rgba(124,58,237,0.2); color: #c4b5fd; }

    .prediction-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .pred-card { background: rgba(0,0,0,0.3); border-radius: 10px; padding: 16px; text-align: center; }
    .pred-label { font-size: 12px; color: #94a3b8; margin-bottom: 6px; }
    .pred-value { font-size: 22px; font-weight: 700; color: #fff; }
    .likelihood-high { color: #4ade80; }
    .likelihood-medium { color: #fbbf24; }
    .likelihood-low { color: #f87171; }

    .factors h4 { color: #a78bfa; margin: 12px 0 8px; }
    .factors ul { padding-left: 20px; }
    .factors li { margin: 4px 0; font-size: 13px; color: #cbd5e1; }

    .error-banner { background: rgba(239,68,68,0.2); border: 1px solid rgba(239,68,68,0.3); border-radius: 8px; padding: 12px 16px; margin-top: 16px; display: flex; justify-content: space-between; align-items: center; color: #f87171; }
    .error-banner button { background: none; border: 1px solid rgba(239,68,68,0.3); color: #f87171; padding: 4px 12px; border-radius: 4px; cursor: pointer; }

    .recommendations h4 { color: #a78bfa; margin: 12px 0 8px; }
    .recommendations ul { padding-left: 20px; }
    .recommendations li { margin: 4px 0; font-size: 13px; color: #cbd5e1; }
    .discrepancies h4 { color: #f87171; margin: 12px 0 8px; }
    .validation-checks h4, .anomalies h4, .anomaly-list h4 { color: #a78bfa; margin: 12px 0 8px; }
    .recommendations-list h4 { color: #a78bfa; margin: 12px 0 8px; }

    @media (max-width: 768px) {
      .agents-grid { grid-template-columns: 1fr; padding: 16px; }
      .workspace { padding: 0 16px 16px; }
      .strengths-weaknesses { grid-template-columns: 1fr; }
      .prediction-grid { grid-template-columns: 1fr 1fr; }
      .header-content { flex-direction: column; gap: 12px; align-items: flex-start; }
    }
  `]
})
export class AiDashboardComponent implements OnInit {
  @ViewChild('chatContainer') chatContainer!: ElementRef;

  agents = [
    { id: 'natural-language', name: 'Natural Language Query', description: 'Ask questions about blockchain data in plain English', emoji: '💬', gradient: 'linear-gradient(135deg, #7c3aed, #6d28d9)' },
    { id: 'document-verification', name: 'Document Verification', description: 'Verify academic documents against blockchain', emoji: '🛡️', gradient: 'linear-gradient(135deg, #0ea5e9, #0284c7)' },
    { id: 'approval-workflow', name: 'Smart Approval', description: 'AI-powered record validation before approval', emoji: '✅', gradient: 'linear-gradient(135deg, #22c55e, #16a34a)' },
    { id: 'anomaly-detection', name: 'Anomaly Detection', description: 'Detect suspicious patterns and fraud', emoji: '🔍', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
    { id: 'student-advisory', name: 'Student Advisor', description: 'Personalized academic guidance and predictions', emoji: '🎓', gradient: 'linear-gradient(135deg, #ec4899, #db2777)' }
  ];

  activeAgent: string = 'natural-language';
  isProcessing = false;
  errorMessage = '';

  // NL Query
  chatMessages: ChatMessage[] = [];
  currentQuestion = '';
  quickQueries = [
    'How many students are enrolled?',
    'Show pending records',
    'List CSE department students',
    'What are the dashboard stats?',
    'Show all certificates'
  ];

  // Document Verification
  verifyRollNumber = '';
  documentText = '';
  verificationResult: any = null;

  // Approval Workflow
  validateRecordId = '';
  validationResult: any = null;

  // Anomaly Detection
  anomalyTab = 'student';
  anomalyRollNumber = '';
  anomalyDepartment = '';
  anomalyResult: any = null;
  departments = ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'MME', 'BT', 'CHE'];

  // Student Advisory
  advisoryTab = 'advice';
  advisoryRollNumber = '';
  advisoryQuestion = '';
  adviceResult: string = '';
  performanceResult: any = null;
  predictionResult: any = null;

  constructor(
    private blockchainService: BlockchainService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.chatMessages.push({
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant for the Academic Records Blockchain system. Ask me anything about students, records, certificates, or departmental data. Try one of the quick queries below or type your own question!',
      timestamp: new Date()
    });
  }

  selectAgent(id: string) {
    this.activeAgent = id;
    this.errorMessage = '';
  }

  goBack() {
    const user = this.authService.currentUser;
    if (user) {
      const roleRoutes: Record<string, string> = {
        admin: '/admin/dashboard',
        student: '/student/profile/' + user.userId,
        department: '/department/dashboard',
        faculty: '/faculty/dashboard'
      };
      this.router.navigate([roleRoutes[user.role] || '/']);
    } else {
      this.router.navigate(['/']);
    }
  }

  // ============ NL Query Agent ============

  askQuestion(question: string) {
    if (!question?.trim() || this.isProcessing) return;

    const userMsg: ChatMessage = { role: 'user', content: question, timestamp: new Date() };
    this.chatMessages.push(userMsg);
    this.currentQuestion = '';

    const loadingMsg: ChatMessage = { role: 'assistant', content: '', timestamp: new Date(), loading: true };
    this.chatMessages.push(loadingMsg);
    this.scrollChat();

    this.isProcessing = true;
    this.blockchainService.aiQuery(question).subscribe({
      next: (res) => {
        loadingMsg.loading = false;
        if (res.data?.needsClarification) {
          loadingMsg.content = res.data.question || 'Could you please clarify your question?';
        } else {
          loadingMsg.content = res.data?.answer || 'No answer available.';
          loadingMsg.rawData = res.data?.rawData;
        }
        this.isProcessing = false;
        this.scrollChat();
      },
      error: (err) => {
        loadingMsg.loading = false;
        loadingMsg.content = 'Sorry, I encountered an error processing your question. Please try again.';
        this.isProcessing = false;
        this.scrollChat();
      }
    });
  }

  // ============ Document Verification ============

  verifyDocument() {
    if (!this.verifyRollNumber || !this.documentText || this.isProcessing) return;
    this.isProcessing = true;
    this.verificationResult = null;
    this.errorMessage = '';

    this.blockchainService.aiAnalyzeDocumentText(this.documentText, this.verifyRollNumber).subscribe({
      next: (parseRes) => {
        const parsed = parseRes.data;
        this.blockchainService.aiVerifyDocument(parsed, this.verifyRollNumber).subscribe({
          next: (verifyRes) => {
            this.verificationResult = verifyRes.data;
            this.isProcessing = false;
          },
          error: (err) => {
            this.errorMessage = 'Verification failed: ' + (err.error?.message || err.message);
            this.isProcessing = false;
          }
        });
      },
      error: (err) => {
        this.errorMessage = 'Document parsing failed: ' + (err.error?.message || err.message);
        this.isProcessing = false;
      }
    });
  }

  // ============ Approval Workflow ============

  validateRecord() {
    if (!this.validateRecordId || this.isProcessing) return;
    this.isProcessing = true;
    this.validationResult = null;
    this.errorMessage = '';

    this.blockchainService.aiValidateRecord(this.validateRecordId).subscribe({
      next: (res) => {
        this.validationResult = res.data;
        this.isProcessing = false;
      },
      error: (err) => {
        this.errorMessage = 'Validation failed: ' + (err.error?.message || err.message);
        this.isProcessing = false;
      }
    });
  }

  // ============ Anomaly Detection ============

  scanStudentAnomaly() {
    if (!this.anomalyRollNumber || this.isProcessing) return;
    this.isProcessing = true;
    this.anomalyResult = null;
    this.errorMessage = '';

    this.blockchainService.aiAnomalyStudent(this.anomalyRollNumber).subscribe({
      next: (res) => { this.anomalyResult = res.data; this.isProcessing = false; },
      error: (err) => { this.errorMessage = 'Scan failed: ' + (err.error?.message || err.message); this.isProcessing = false; }
    });
  }

  scanDepartmentAnomaly() {
    if (!this.anomalyDepartment || this.isProcessing) return;
    this.isProcessing = true;
    this.anomalyResult = null;
    this.errorMessage = '';

    this.blockchainService.aiAnomalyDepartment(this.anomalyDepartment).subscribe({
      next: (res) => { this.anomalyResult = res.data; this.isProcessing = false; },
      error: (err) => { this.errorMessage = 'Scan failed: ' + (err.error?.message || err.message); this.isProcessing = false; }
    });
  }

  scanSystemAnomaly() {
    if (this.isProcessing) return;
    this.isProcessing = true;
    this.anomalyResult = null;
    this.errorMessage = '';

    this.blockchainService.aiAnomalySystem().subscribe({
      next: (res) => { this.anomalyResult = res.data; this.isProcessing = false; },
      error: (err) => { this.errorMessage = 'Scan failed: ' + (err.error?.message || err.message); this.isProcessing = false; }
    });
  }

  // ============ Student Advisory ============

  runAdvisory() {
    if (!this.advisoryRollNumber || this.isProcessing) return;
    this.isProcessing = true;
    this.errorMessage = '';

    if (this.advisoryTab === 'advice') {
      this.adviceResult = '';
      this.blockchainService.aiAdvise(this.advisoryRollNumber, this.advisoryQuestion).subscribe({
        next: (res) => { this.adviceResult = res.data?.advice || 'No advice available.'; this.isProcessing = false; },
        error: (err) => { this.errorMessage = 'Advisory failed: ' + (err.error?.message || err.message); this.isProcessing = false; }
      });
    } else if (this.advisoryTab === 'performance') {
      this.performanceResult = null;
      this.blockchainService.aiAnalyzePerformance(this.advisoryRollNumber).subscribe({
        next: (res) => { this.performanceResult = res.data; this.isProcessing = false; },
        error: (err) => { this.errorMessage = 'Analysis failed: ' + (err.error?.message || err.message); this.isProcessing = false; }
      });
    } else if (this.advisoryTab === 'predict') {
      this.predictionResult = null;
      this.blockchainService.aiPredictOutcome(this.advisoryRollNumber).subscribe({
        next: (res) => { this.predictionResult = res.data; this.isProcessing = false; },
        error: (err) => { this.errorMessage = 'Prediction failed: ' + (err.error?.message || err.message); this.isProcessing = false; }
      });
    }
  }

  // ============ Helpers ============

  formatMarkdown(text: string): string {
    if (!text) return '';
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/^- (.*$)/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
      .replace(/<\/ul>\s*<ul>/g, '')
      .replace(/\n/g, '<br>');
  }

  private scrollChat() {
    setTimeout(() => {
      if (this.chatContainer?.nativeElement) {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }
}
