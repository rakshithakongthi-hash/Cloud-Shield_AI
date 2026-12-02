/**
 * CloudShield AI — Simulated Telemetry & Risk Dataset
 * All entities, vulnerabilities, alerts, dependencies, and metrics below are
 * strictly SIMULATED for demonstration and evaluation purposes.
 * No real CVE identifiers or live production telemetry are used.
 */

export const SIMULATION_LABEL = 'Simulated';

// Demo users for frontend prototype authentication only.
// Real authentication and role enforcement will be handled by Supabase Auth + RLS.
export const demoUsers = [
  {
    id: 'usr-admin-01',
    name: 'Admin User',
    email: 'admin@technova.com',
    password: 'Admin@123',
    role: 'admin',
    status: 'Active',
    department: 'Security Operations',
    lastActive: 'Active now',
    dataClassification: 'Simulated',
  },
  {
    id: 'usr-analyst-01',
    name: 'Security Analyst',
    email: 'analyst@technova.com',
    password: 'Analyst@123',
    role: 'analyst',
    status: 'Active',
    department: 'Threat Intelligence',
    lastActive: '15 mins ago',
    dataClassification: 'Simulated',
  },
];

export const vendors = [
  {
    id: 'vendor-aws',
    name: 'AWS',
    serviceType: 'Cloud Infrastructure',
    category: 'Cloud Infrastructure',
    website: 'https://aws.amazon.com',
    tier: 'Tier 1 — Critical',
    region: 'us-east-1',
    riskScore: 84,
    riskLevel: 'Critical',
    monitoringStatus: 'At Risk',
    status: 'At Risk',
    lastReviewedDate: '2026-12-02',
    uptime: '99.96%',
    basePostureRisk: 28,
    slaCompliance: 98.4,
    lastAssessment: '12 mins ago',
    owner: 'Cloud Platform Team',
    description:
      'Primary public cloud provider hosting storefront compute, key management, container registry, and snapshot storage (Simulated).',
    connectedApplications: ['Shopping Storefront', 'Checkout Engine', 'CI/CD Pipeline'],
    dataClassification: 'Simulated',
  },
  {
    id: 'vendor-stripe',
    name: 'Stripe',
    serviceType: 'Payment Processing',
    category: 'Payment Processing',
    website: 'https://stripe.com',
    tier: 'Tier 1 — Critical',
    region: 'Global Edge',
    riskScore: 72,
    riskLevel: 'High',
    monitoringStatus: 'Elevated',
    status: 'Elevated',
    lastReviewedDate: '2026-12-01',
    uptime: '99.99%',
    basePostureRisk: 24,
    slaCompliance: 99.7,
    lastAssessment: '18 mins ago',
    owner: 'FinOps & Payments',
    description:
      'External card tokenization, checkout intent API, and signed payment webhook provider (Simulated).',
    connectedApplications: ['Checkout Engine', 'Billing Reconciliation'],
    dataClassification: 'Simulated',
  },
  {
    id: 'vendor-sendgrid',
    name: 'SendGrid',
    serviceType: 'Email Delivery',
    category: 'Transactional Email',
    website: 'https://sendgrid.com',
    tier: 'Tier 2 — High',
    region: 'us-west-2',
    riskScore: 29,
    riskLevel: 'Low',
    monitoringStatus: 'Active',
    status: 'Operational',
    lastReviewedDate: '2026-11-28',
    uptime: '99.94%',
    basePostureRisk: 18,
    slaCompliance: 99.1,
    lastAssessment: '31 mins ago',
    owner: 'Customer Comms',
    description:
      'Transactional SMTP relay and delivery webhook service for customer order confirmations and alerts (Simulated).',
    connectedApplications: ['Receipt Notification Service'],
    dataClassification: 'Simulated',
  },
  {
    id: 'vendor-mongodb',
    name: 'MongoDB Atlas',
    serviceType: 'Managed Database',
    category: 'Managed Database',
    website: 'https://www.mongodb.com/atlas',
    tier: 'Tier 1 — Critical',
    region: 'us-east-1',
    riskScore: 66,
    riskLevel: 'High',
    monitoringStatus: 'Elevated',
    status: 'Elevated',
    lastReviewedDate: '2026-12-01',
    uptime: '99.92%',
    basePostureRisk: 26,
    slaCompliance: 98.9,
    lastAssessment: '9 mins ago',
    owner: 'Data Engineering',
    description:
      'Managed replica database cluster storing customer profiles, session ledgers, and audit metadata (Simulated).',
    connectedApplications: ['Customer Profile Store', 'Order Ledger'],
    dataClassification: 'Simulated',
  },
  {
    id: 'vendor-github',
    name: 'GitHub',
    serviceType: 'Source Control & CI/CD',
    category: 'Source Control & CI/CD',
    website: 'https://github.com',
    tier: 'Tier 1 — Critical',
    region: 'Global SaaS',
    riskScore: 81,
    riskLevel: 'Critical',
    monitoringStatus: 'At Risk',
    status: 'At Risk',
    lastReviewedDate: '2026-12-02',
    uptime: '99.95%',
    basePostureRisk: 25,
    slaCompliance: 99.2,
    lastAssessment: '6 mins ago',
    owner: 'DevSecOps',
    description:
      'Source repository host, OIDC identity broker, and Actions CI/CD runner orchestrator (Simulated).',
    connectedApplications: ['CI/CD Pipeline', 'Shopping Storefront'],
    dataClassification: 'Simulated',
  },
  {
    id: 'vendor-azure',
    name: 'Microsoft Azure',
    serviceType: 'Identity & Cloud',
    category: 'Identity & Cloud Services',
    website: 'https://azure.microsoft.com',
    tier: 'Tier 2 — High',
    region: 'eastus2',
    riskScore: 48,
    riskLevel: 'Medium',
    monitoringStatus: 'Active',
    status: 'Operational',
    lastReviewedDate: '2026-11-30',
    uptime: '99.97%',
    basePostureRisk: 20,
    slaCompliance: 99.5,
    lastAssessment: '24 mins ago',
    owner: 'Identity & Access',
    description:
      'Enterprise SSO federation, Entra ID OAuth tokens, and conditional access policy provider (Simulated).',
    connectedApplications: ['Admin SSO Portal', 'Receipt Notification Service'],
    dataClassification: 'Simulated',
  },
];

export const servers = [
  {
    id: 'srv-shopping-web-01',
    name: 'Shopping-Web-01',
    type: 'Web',
    vendorId: 'vendor-aws',
    vendorName: 'AWS',
    operatingSystem: 'Ubuntu 24.04 LTS',
    softwareVersion: 'Nginx 1.26.2',
    privateIp: '10.24.10.14',
    ipAddress: '10.24.10.14 (Simulated)',
    status: 'Warning',
    healthStatus: 'Warning',
    riskScore: 68,
    lastChecked: '2026-12-02 11:01 (Simulated)',
    role: 'Public Storefront & API Gateway',
    environment: 'Production',
    region: 'us-east-1a',
    cpuUsage: 74,
    memoryUsage: 68,
    diskUsage: 54,
    uptime: '99.91%',
    patchLevel: '2 pending patches',
    lastHeartbeat: '22s ago',
    connectedServices: ['CloudFront Edge', 'Internal Checkout RPC', 'Admin SSO Federation'],
    dataClassification: 'Simulated',
  },
  {
    id: 'srv-payment-app-01',
    name: 'Payment-App-01',
    type: 'Application',
    vendorId: 'vendor-stripe',
    vendorName: 'Stripe',
    operatingSystem: 'RHEL 9.4',
    softwareVersion: 'Node.js 22.11.0',
    privateIp: '10.24.20.22',
    ipAddress: '10.24.20.22 (Simulated)',
    status: 'Critical',
    healthStatus: 'Critical',
    riskScore: 86,
    lastChecked: '2026-12-02 11:02 (Simulated)',
    role: 'Checkout & Tokenization Service',
    environment: 'Production',
    region: 'us-east-1b',
    cpuUsage: 86,
    memoryUsage: 81,
    diskUsage: 62,
    uptime: '99.84%',
    patchLevel: '1 critical patch',
    lastHeartbeat: '14s ago',
    connectedServices: ['Stripe Webhook API', 'AWS KMS Signing', 'Order Ledger Write'],
    dataClassification: 'Simulated',
  },
  {
    id: 'srv-customer-db-01',
    name: 'Customer-DB-01',
    type: 'Database',
    vendorId: 'vendor-mongodb',
    vendorName: 'MongoDB Atlas',
    operatingSystem: 'Debian 12.7',
    softwareVersion: 'MongoDB 7.0.14',
    privateIp: '10.24.30.08',
    ipAddress: '10.24.30.08 (Simulated)',
    status: 'Warning',
    healthStatus: 'Warning',
    riskScore: 64,
    lastChecked: '2026-12-02 11:00 (Simulated)',
    role: 'Primary Customer & Order Store',
    environment: 'Production',
    region: 'us-east-1c',
    cpuUsage: 69,
    memoryUsage: 79,
    diskUsage: 76,
    uptime: '99.95%',
    patchLevel: '1 high patch',
    lastHeartbeat: '19s ago',
    connectedServices: ['Replica Cluster Sync', 'Encrypted S3 Snapshots'],
    dataClassification: 'Simulated',
  },
  {
    id: 'srv-email-service-01',
    name: 'Email-Service-01',
    type: 'Application',
    vendorId: 'vendor-sendgrid',
    vendorName: 'SendGrid',
    operatingSystem: 'Ubuntu 22.04 LTS',
    softwareVersion: 'Python 3.12 / Celery 5.4',
    privateIp: '10.28.12.41',
    ipAddress: '10.28.12.41 (Simulated)',
    status: 'Online',
    healthStatus: 'Healthy',
    riskScore: 28,
    lastChecked: '2026-12-02 11:02 (Simulated)',
    role: 'Notification & Receipt Worker',
    environment: 'Production',
    region: 'us-west-2a',
    cpuUsage: 38,
    memoryUsage: 49,
    diskUsage: 41,
    uptime: '99.99%',
    patchLevel: 'Up to date',
    lastHeartbeat: '11s ago',
    connectedServices: ['SendGrid SMTP Relay', 'Entra ID Token Relay'],
    dataClassification: 'Simulated',
  },
  {
    id: 'srv-deployment-01',
    name: 'Deployment-Server-01',
    type: 'Cloud',
    vendorId: 'vendor-github',
    vendorName: 'GitHub',
    operatingSystem: 'Amazon Linux 2023',
    softwareVersion: 'Docker 27.3.1 / Runner',
    privateIp: '10.24.40.55',
    ipAddress: '10.24.40.55 (Simulated)',
    status: 'Critical',
    healthStatus: 'Critical',
    riskScore: 88,
    lastChecked: '2026-12-02 11:02 (Simulated)',
    role: 'CI/CD Runner & Artifact Publisher',
    environment: 'CI/CD',
    region: 'us-east-1a',
    cpuUsage: 91,
    memoryUsage: 84,
    diskUsage: 71,
    uptime: '99.78%',
    patchLevel: '2 critical patches',
    lastHeartbeat: '9s ago',
    connectedServices: ['GitHub Actions OIDC', 'AWS ECR Registry', 'Artifact Deployer'],
    dataClassification: 'Simulated',
  },
];

export const dependencies = [
  {
    id: 'dep-01',
    sourceId: 'vendor-aws',
    sourceName: 'AWS',
    targetId: 'srv-shopping-web-01',
    targetName: 'Shopping-Web-01',
    relation: 'Compute & Edge Routing',
    criticality: 'Critical',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-02',
    sourceId: 'vendor-aws',
    sourceName: 'AWS',
    targetId: 'srv-payment-app-01',
    targetName: 'Payment-App-01',
    relation: 'KMS Key Management',
    criticality: 'Critical',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-03',
    sourceId: 'vendor-aws',
    sourceName: 'AWS',
    targetId: 'srv-customer-db-01',
    targetName: 'Customer-DB-01',
    relation: 'Encrypted Snapshot Storage',
    criticality: 'High',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-04',
    sourceId: 'vendor-aws',
    sourceName: 'AWS',
    targetId: 'srv-deployment-01',
    targetName: 'Deployment-Server-01',
    relation: 'Container Registry & IAM',
    criticality: 'High',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-05',
    sourceId: 'vendor-stripe',
    sourceName: 'Stripe',
    targetId: 'srv-payment-app-01',
    targetName: 'Payment-App-01',
    relation: 'Payment Intent & Webhook API',
    criticality: 'Critical',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-06',
    sourceId: 'vendor-mongodb',
    sourceName: 'MongoDB Atlas',
    targetId: 'srv-customer-db-01',
    targetName: 'Customer-DB-01',
    relation: 'Replica Cluster Sync',
    criticality: 'Critical',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-07',
    sourceId: 'vendor-sendgrid',
    sourceName: 'SendGrid',
    targetId: 'srv-email-service-01',
    targetName: 'Email-Service-01',
    relation: 'SMTP & Delivery Webhooks',
    criticality: 'Medium',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-08',
    sourceId: 'vendor-github',
    sourceName: 'GitHub',
    targetId: 'srv-deployment-01',
    targetName: 'Deployment-Server-01',
    relation: 'Actions Runners & OIDC',
    criticality: 'Critical',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-09',
    sourceId: 'vendor-github',
    sourceName: 'GitHub',
    targetId: 'srv-shopping-web-01',
    targetName: 'Shopping-Web-01',
    relation: 'Release Artifact Deployment',
    criticality: 'High',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-10',
    sourceId: 'vendor-azure',
    sourceName: 'Microsoft Azure',
    targetId: 'srv-email-service-01',
    targetName: 'Email-Service-01',
    relation: 'Entra ID OAuth Token Relay',
    criticality: 'Medium',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-11',
    sourceId: 'vendor-azure',
    sourceName: 'Microsoft Azure',
    targetId: 'srv-shopping-web-01',
    targetName: 'Shopping-Web-01',
    relation: 'Admin SSO Federation',
    criticality: 'High',
    dataClassification: 'Simulated',
  },
  {
    id: 'dep-12',
    sourceId: 'srv-shopping-web-01',
    sourceName: 'Shopping-Web-01',
    targetId: 'srv-payment-app-01',
    targetName: 'Payment-App-01',
    relation: 'Internal Checkout RPC',
    criticality: 'Critical',
    dataClassification: 'Simulated',
  },
];

export const vulnerabilities = [
  {
    id: 'SIM-VULN-001',
    title: 'Over-permissive IAM AssumeRole policy on edge proxy',
    severity: 'Critical',
    affectedVendorId: 'vendor-aws',
    vendorId: 'vendor-aws',
    vendorName: 'AWS',
    serverId: 'srv-shopping-web-01',
    serverName: 'Shopping-Web-01',
    status: 'Open',
    riskWeight: 9.4,
    detectedAt: '2026-12-02 09:15',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-002',
    title: 'Unrotated deployment signing key in container workflow',
    severity: 'High',
    affectedVendorId: 'vendor-aws',
    vendorId: 'vendor-aws',
    vendorName: 'AWS',
    serverId: 'srv-deployment-01',
    serverName: 'Deployment-Server-01',
    status: 'Open',
    riskWeight: 8.1,
    detectedAt: '2026-12-01 21:40',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-003',
    title: 'Legacy TLS 1.1 fallback enabled on snapshot endpoint',
    severity: 'Medium',
    affectedVendorId: 'vendor-aws',
    vendorId: 'vendor-aws',
    vendorName: 'AWS',
    serverId: 'srv-customer-db-01',
    serverName: 'Customer-DB-01',
    status: 'In Review',
    riskWeight: 5.8,
    detectedAt: '2026-12-01 16:05',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-004',
    title: 'Webhook signature replay window exceeds hardened threshold',
    severity: 'Critical',
    affectedVendorId: 'vendor-stripe',
    vendorId: 'vendor-stripe',
    vendorName: 'Stripe',
    serverId: 'srv-payment-app-01',
    serverName: 'Payment-App-01',
    status: 'Open',
    riskWeight: 9.1,
    detectedAt: '2026-12-02 08:42',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-005',
    title: 'Verbose checkout error metadata exposed in staging headers',
    severity: 'Low',
    affectedVendorId: null,
    vendorId: null,
    vendorName: null,
    serverId: 'srv-payment-app-01',
    serverName: 'Payment-App-01',
    status: 'Mitigated',
    riskWeight: 2.9,
    detectedAt: '2026-11-30 14:20',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-006',
    title: 'Broad IP allowlist CIDR block on replica sync listener',
    severity: 'High',
    affectedVendorId: 'vendor-mongodb',
    vendorId: 'vendor-mongodb',
    vendorName: 'MongoDB Atlas',
    serverId: 'srv-customer-db-01',
    serverName: 'Customer-DB-01',
    status: 'Open',
    riskWeight: 8.4,
    detectedAt: '2026-12-02 07:30',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-007',
    title: 'Audit log retention window below 90-day compliance baseline',
    severity: 'Medium',
    affectedVendorId: 'vendor-mongodb',
    vendorId: 'vendor-mongodb',
    vendorName: 'MongoDB Atlas',
    serverId: 'srv-customer-db-01',
    serverName: 'Customer-DB-01',
    status: 'In Review',
    riskWeight: 5.3,
    detectedAt: '2026-12-01 11:10',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-008',
    title: 'Self-hosted runner token scope permits cross-repo write',
    severity: 'Critical',
    affectedVendorId: 'vendor-github',
    vendorId: 'vendor-github',
    vendorName: 'GitHub',
    serverId: 'srv-deployment-01',
    serverName: 'Deployment-Server-01',
    status: 'Open',
    riskWeight: 9.6,
    detectedAt: '2026-12-02 10:05',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-009',
    title: 'Unpinned third-party build action in storefront pipeline',
    severity: 'High',
    affectedVendorId: null,
    vendorId: null,
    vendorName: null,
    serverId: 'srv-shopping-web-01',
    serverName: 'Shopping-Web-01',
    status: 'Open',
    riskWeight: 7.8,
    detectedAt: '2026-12-01 18:50',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-010',
    title: 'Shared API key lacks IP restriction on transactional relay',
    severity: 'Medium',
    affectedVendorId: 'vendor-sendgrid',
    vendorId: 'vendor-sendgrid',
    vendorName: 'SendGrid',
    serverId: 'srv-email-service-01',
    serverName: 'Email-Service-01',
    status: 'In Review',
    riskWeight: 5.5,
    detectedAt: '2026-11-30 19:15',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-011',
    title: 'Conditional access exemption detected on service principal',
    severity: 'High',
    affectedVendorId: 'vendor-azure',
    vendorId: 'vendor-azure',
    vendorName: 'Microsoft Azure',
    serverId: 'srv-email-service-01',
    serverName: 'Email-Service-01',
    status: 'Open',
    riskWeight: 7.5,
    detectedAt: '2026-12-01 22:12',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-VULN-012',
    title: 'Idle OAuth session lifetime exceeds 12-hour policy target',
    severity: 'Low',
    affectedVendorId: null,
    vendorId: null,
    vendorName: null,
    serverId: 'srv-shopping-web-01',
    serverName: 'Shopping-Web-01',
    status: 'Mitigated',
    riskWeight: 3.1,
    detectedAt: '2026-11-29 10:45',
    dataClassification: 'Simulated',
  },
];

export const alerts = [
  {
    id: 'SIM-ALT-001',
    title: 'Privilege escalation path detected in CI/CD runner',
    description: 'Simulated token scope analysis flagged elevated write permissions between GitHub Actions and Deployment-Server-01.',
    severity: 'Critical',
    status: 'Active',
    vendorId: 'vendor-github',
    vendorName: 'GitHub',
    serverId: 'srv-deployment-01',
    serverName: 'Deployment-Server-01',
    timestamp: '6 mins ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ALT-002',
    title: 'Anomalous payment webhook retry surge',
    description: 'Simulated traffic telemetry indicates unsigned retry attempts targeting Payment-App-01 Stripe callback handler.',
    severity: 'Critical',
    status: 'Active',
    vendorId: 'vendor-stripe',
    vendorName: 'Stripe',
    serverId: 'srv-payment-app-01',
    serverName: 'Payment-App-01',
    timestamp: '14 mins ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ALT-003',
    title: 'Cross-account IAM role assumption drift',
    description: 'Simulated policy scanner detected wildcard resource permission attached to Shopping-Web-01 role.',
    severity: 'Critical',
    status: 'Active',
    vendorId: 'vendor-aws',
    vendorName: 'AWS',
    serverId: 'srv-shopping-web-01',
    serverName: 'Shopping-Web-01',
    timestamp: '29 mins ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ALT-004',
    title: 'Unauthorized CIDR range added to cluster firewall',
    description: 'Simulated network posture check observed overly broad ingress rule on MongoDB Atlas replica sync.',
    severity: 'High',
    status: 'Active',
    vendorId: 'vendor-mongodb',
    vendorName: 'MongoDB Atlas',
    serverId: 'srv-customer-db-01',
    serverName: 'Customer-DB-01',
    timestamp: '45 mins ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ALT-005',
    title: 'Container registry pull spike on runner host',
    description: 'Simulated runtime monitor recorded 3.2x baseline image pulls from AWS ECR to Deployment-Server-01.',
    severity: 'High',
    status: 'Monitoring',
    vendorId: 'vendor-aws',
    vendorName: 'AWS',
    serverId: 'srv-deployment-01',
    serverName: 'Deployment-Server-01',
    timestamp: '1 hr ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ALT-006',
    title: 'Service principal MFA bypass exception logged',
    description: 'Simulated Entra ID audit feed flagged an exemption rule associated with Email-Service-01.',
    severity: 'High',
    status: 'Monitoring',
    vendorId: 'vendor-azure',
    vendorName: 'Microsoft Azure',
    serverId: 'srv-email-service-01',
    serverName: 'Email-Service-01',
    timestamp: '2 hrs ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ALT-007',
    title: 'SMTP relay burst rate exceeded soft threshold',
    description: 'Simulated outbound mail queue stabilized after automated throttling policy took effect.',
    severity: 'Medium',
    status: 'Resolved',
    vendorId: 'vendor-sendgrid',
    vendorName: 'SendGrid',
    serverId: 'srv-email-service-01',
    serverName: 'Email-Service-01',
    timestamp: '4 hrs ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ALT-008',
    title: 'Database backup checksum verification warning',
    description: 'Simulated snapshot integrity re-check completed successfully with zero corruption.',
    severity: 'Low',
    status: 'Resolved',
    vendorId: 'vendor-mongodb',
    vendorName: 'MongoDB Atlas',
    serverId: 'srv-customer-db-01',
    serverName: 'Customer-DB-01',
    timestamp: '6 hrs ago',
    dataClassification: 'Simulated',
  },
];

export const recentActivity = [
  {
    id: 'SIM-ACT-001',
    action: 'Simulated attack surface scan completed across 6 vendors and 5 servers',
    actor: 'CloudShield Risk Engine',
    target: 'All Connected Assets',
    category: 'Scan',
    timestamp: '4 mins ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ACT-002',
    action: 'Triggered critical simulated alert SIM-ALT-001 for CI/CD token scope',
    actor: 'Policy Guardrail',
    target: 'GitHub → Deployment-Server-01',
    category: 'Alert',
    timestamp: '6 mins ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ACT-003',
    action: 'Updated Stripe webhook verification posture score after simulated probe',
    actor: 'Vendor Telemetry',
    target: 'Stripe → Payment-App-01',
    category: 'Risk Update',
    timestamp: '15 mins ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ACT-004',
    action: 'Dependency graph verified 12 active service-to-vendor pathways',
    actor: 'Topology Mapper',
    target: 'Dependency Map',
    category: 'Topology',
    timestamp: '34 mins ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ACT-005',
    action: 'Resolved simulated SMTP burst warning on transactional mail relay',
    actor: 'Auto-Remediation',
    target: 'SendGrid → Email-Service-01',
    category: 'Resolution',
    timestamp: '4 hrs ago',
    dataClassification: 'Simulated',
  },
  {
    id: 'SIM-ACT-006',
    action: 'Exported simulated executive compliance snapshot for weekly review',
    actor: 'Security Ops Lead',
    target: 'Reports Archive',
    category: 'Report',
    timestamp: '6 hrs ago',
    dataClassification: 'Simulated',
  },
];

const SEVERITY_PENALTY = {
  Critical: 22,
  High: 14,
  Medium: 7,
  Low: 3,
};

/**
 * Computes a vendor's risk score (0-100) dynamically from demoData.js records:
 * base posture + open/in-review vulnerabilities + active/monitoring alerts + connected server load.
 */
export function calculateVendorRiskScore(vendorId) {
  const vendor = vendors.find((v) => v.id === vendorId);
  if (!vendor) return 0;

  const vendorVulns = vulnerabilities.filter(
    (v) => v.vendorId === vendorId && v.status !== 'Mitigated'
  );
  const vendorActiveAlerts = alerts.filter(
    (a) => a.vendorId === vendorId && a.status !== 'Resolved'
  );
  const vendorDeps = dependencies.filter((d) => d.sourceId === vendorId);

  const vulnScore = vendorVulns.reduce(
    (sum, item) => sum + (SEVERITY_PENALTY[item.severity] || 0),
    0
  );
  const alertScore = vendorActiveAlerts.reduce(
    (sum, item) => sum + (item.status === 'Active' ? 11 : 5),
    0
  );
  const blastRadiusScore = vendorDeps.length * 3;

  return Math.min(99, Math.round(vendor.basePostureRisk + vulnScore + alertScore + blastRadiusScore));
}

export function getEnrichedVendors() {
  return vendors.map((vendor) => {
    const linkedVulns = vulnerabilities.filter((v) => v.vendorId === vendor.id);
    const activeAlerts = alerts.filter(
      (a) => a.vendorId === vendor.id && a.status === 'Active'
    );
    const connectedServers = dependencies.filter((d) => d.sourceId === vendor.id);
    const riskScore = calculateVendorRiskScore(vendor.id);

    return {
      ...vendor,
      riskScore,
      vulnerabilityCount: linkedVulns.length,
      criticalCount: linkedVulns.filter((v) => v.severity === 'Critical').length,
      activeAlertCount: activeAlerts.length,
      dependencyCount: connectedServers.length,
    };
  });
}

export function getEnrichedServers() {
  return servers.map((server) => {
    const serverVulns = vulnerabilities.filter((v) => v.serverId === server.id);
    const serverAlerts = alerts.filter(
      (a) => a.serverId === server.id && a.status === 'Active'
    );
    const linkedDeps = dependencies.filter(
      (d) => d.targetId === server.id || d.sourceId === server.id
    );

    const healthPenalty =
      server.healthStatus === 'Critical' ? 28 : server.healthStatus === 'Warning' ? 14 : 4;
    const vulnPenalty = serverVulns.reduce(
      (sum, v) => sum + (v.status === 'Mitigated' ? 2 : (SEVERITY_PENALTY[v.severity] || 0) * 0.75),
      0
    );
    const resourcePressure = Math.round((server.cpuUsage + server.memoryUsage) / 16);
    const riskScore = Math.min(99, Math.round(healthPenalty + vulnPenalty + resourcePressure));

    return {
      ...server,
      riskScore,
      vulnerabilityCount: serverVulns.length,
      activeAlertCount: serverAlerts.length,
      dependencyCount: linkedDeps.length,
    };
  });
}

export function getSeverityBreakdown() {
  const order = ['Critical', 'High', 'Medium', 'Low'];
  const colors = {
    Critical: '#F43F5E',
    High: '#F59E0B',
    Medium: '#3B82F6',
    Low: '#8B5CF6',
  };

  return order.map((severity) => {
    const count = vulnerabilities.filter((v) => v.severity === severity).length;
    return {
      name: severity,
      value: count,
      percentage: vulnerabilities.length
        ? Math.round((count / vulnerabilities.length) * 100)
        : 0,
      color: colors[severity],
    };
  });
}

export function getDashboardMetrics() {
  const enrichedVendors = getEnrichedVendors();
  const enrichedServers = getEnrichedServers();

  const totalVendors = vendors.length;
  const totalServers = servers.length;
  const totalVulnerabilities = vulnerabilities.length;
  const criticalVulnerabilities = vulnerabilities.filter(
    (v) => v.severity === 'Critical'
  ).length;
  const activeIncidents = alerts.filter((a) => a.status === 'Active').length;
  const connectedDependencies = dependencies.length;

  const avgVendorRisk =
    enrichedVendors.reduce((sum, v) => sum + v.riskScore, 0) / totalVendors;
  const avgServerRisk =
    enrichedServers.reduce((sum, s) => sum + s.riskScore, 0) / totalServers;
  const criticalRatioBonus = (criticalVulnerabilities / Math.max(1, totalVulnerabilities)) * 25;
  const incidentPressure = activeIncidents * 2.5;

  const overallRiskScore = Math.min(
    100,
    Math.round(avgVendorRisk * 0.55 + avgServerRisk * 0.3 + criticalRatioBonus + incidentPressure)
  );

  const riskBand =
    overallRiskScore >= 75
      ? 'High Risk'
      : overallRiskScore >= 50
      ? 'Elevated'
      : overallRiskScore >= 30
      ? 'Moderate'
      : 'Low Risk';

  const healthyServers = servers.filter((s) => s.healthStatus === 'Healthy').length;
  const warningServers = servers.filter((s) => s.healthStatus === 'Warning').length;
  const criticalServers = servers.filter((s) => s.healthStatus === 'Critical').length;

  return {
    totalVendors,
    totalServers,
    totalVulnerabilities,
    criticalVulnerabilities,
    activeIncidents,
    totalAlerts: alerts.length,
    connectedDependencies,
    overallRiskScore,
    riskBand,
    avgVendorRisk: Math.round(avgVendorRisk),
    avgServerRisk: Math.round(avgServerRisk),
    healthyServers,
    warningServers,
    criticalServers,
    enrichedVendors,
    enrichedServers,
    severityBreakdown: getSeverityBreakdown(),
  };
}
