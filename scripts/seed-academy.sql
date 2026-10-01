BEGIN;

-- 1. Insert Cohorts
INSERT INTO academy.cohorts (
    id,
    code,
    name,
    description,
    status,
    capacity,
    applications_open_at,
    applications_close_at,
    starts_at,
    ends_at,
    status_changed_at,
    created_at,
    updated_at
) VALUES (
    'c0000000-0000-0000-0000-000000000001'::uuid,
    'cloud-systems-2026-q4',
    'Autumn 2026 Cloud Systems Engineering',
    'Intensive 12-week applied track focusing on distributed consensus, concurrent Go & Rust programming, and Kubernetes cloud infrastructure.',
    'accepting_applications',
    24,
    '2026-09-01 00:00:00+00',
    '2026-10-31 23:59:59+00',
    '2026-11-09 09:00:00+00',
    '2027-02-05 18:00:00+00',
    '2026-09-01 00:00:00+00',
    '2026-09-01 00:00:00+00',
    '2026-09-01 00:00:00+00'
), (
    'c0000000-0000-0000-0000-000000000002'::uuid,
    'sre-resilience-2027-q1',
    'Winter 2027 SRE & Site Reliability Architecture',
    'Advanced systems track covering production chaos engineering, distributed observability, telemetry pipelines, and incident response.',
    'accepting_applications',
    20,
    '2026-09-15 00:00:00+00',
    '2026-12-15 23:59:59+00',
    '2027-01-11 09:00:00+00',
    '2027-04-09 18:00:00+00',
    '2026-09-15 00:00:00+00',
    '2026-09-15 00:00:00+00',
    '2026-09-15 00:00:00+00'
);

-- 2. Insert Courses (draft)
INSERT INTO academy.courses (
    id,
    cohort_id,
    lead_instructor_assignment_id,
    code,
    name,
    description,
    status,
    status_changed_at,
    tuition_amount_minor,
    installment_enabled,
    installment_initial_amount_minor,
    installment_count,
    installment_interval_days,
    installment_grace_days,
    created_at,
    updated_at
) VALUES (
    'd0000000-0000-0000-0000-000000000001'::uuid,
    'c0000000-0000-0000-0000-000000000001'::uuid,
    'e0000000-0000-0000-0000-000000000001'::uuid,
    'dist-sys',
    'Distributed Systems & Consensus Engineering',
    'Build partition-tolerant consensus engines from scratch using Raft, write concurrent lock-free Go data structures, and handle network fault injection.',
    'draft',
    '2026-09-01 00:00:00+00',
    75000000,
    true,
    25000000,
    3,
    30,
    7,
    '2026-09-01 00:00:00+00',
    '2026-09-01 00:00:00+00'
), (
    'd0000000-0000-0000-0000-000000000002'::uuid,
    'c0000000-0000-0000-0000-000000000001'::uuid,
    'e0000000-0000-0000-0000-000000000002'::uuid,
    'cloud-infra',
    'Cloud Native Infrastructure & Kubernetes',
    'Write custom Kubernetes operators and CRDs in Go, design zero-trust service meshes with Envoy, and automate declarative multi-region deployments.',
    'draft',
    '2026-09-01 00:00:00+00',
    70000000,
    true,
    25000000,
    3,
    30,
    7,
    '2026-09-01 00:00:00+00',
    '2026-09-01 00:00:00+00'
), (
    'd0000000-0000-0000-0000-000000000003'::uuid,
    'c0000000-0000-0000-0000-000000000002'::uuid,
    'e0000000-0000-0000-0000-000000000003'::uuid,
    'sre-ops',
    'Site Reliability Engineering & Observability',
    'Instrument telemetry with OpenTelemetry & Prometheus, define error budgets and SLOs, and operate automated recovery engines.',
    'draft',
    '2026-09-15 00:00:00+00',
    65000000,
    false,
    null,
    null,
    null,
    null,
    '2026-09-15 00:00:00+00',
    '2026-09-15 00:00:00+00'
);

-- 3. Insert Lead Instructor Assignments
INSERT INTO academy.course_instructor_assignments (
    id,
    course_id,
    instructor_user_id,
    role,
    assigned_by_user_id,
    assigned_at
) VALUES (
    'e0000000-0000-0000-0000-000000000001'::uuid,
    'd0000000-0000-0000-0000-000000000001'::uuid,
    'a0000000-0000-0000-0000-000000000001'::uuid,
    'lead',
    'a0000000-0000-0000-0000-000000000099'::uuid,
    '2026-09-01 00:00:00+00'
), (
    'e0000000-0000-0000-0000-000000000002'::uuid,
    'd0000000-0000-0000-0000-000000000002'::uuid,
    'a0000000-0000-0000-0000-000000000002'::uuid,
    'lead',
    'a0000000-0000-0000-0000-000000000099'::uuid,
    '2026-09-01 00:00:00+00'
), (
    'e0000000-0000-0000-0000-000000000003'::uuid,
    'd0000000-0000-0000-0000-000000000003'::uuid,
    'a0000000-0000-0000-0000-000000000003'::uuid,
    'lead',
    'a0000000-0000-0000-0000-000000000099'::uuid,
    '2026-09-15 00:00:00+00'
);

-- 4. Insert Curriculum Versions in DRAFT status
INSERT INTO academy.curriculum_versions (
    id,
    course_id,
    version_number,
    created_by_user_id,
    status,
    status_changed_at,
    created_at,
    updated_at
) VALUES (
    'f0000000-0000-0000-0000-000000000001'::uuid,
    'd0000000-0000-0000-0000-000000000001'::uuid,
    1,
    'a0000000-0000-0000-0000-000000000001'::uuid,
    'draft',
    '2026-09-01 00:00:00+00',
    '2026-09-01 00:00:00+00',
    '2026-09-01 00:00:00+00'
), (
    'f0000000-0000-0000-0000-000000000002'::uuid,
    'd0000000-0000-0000-0000-000000000002'::uuid,
    1,
    'a0000000-0000-0000-0000-000000000002'::uuid,
    'draft',
    '2026-09-01 00:00:00+00',
    '2026-09-01 00:00:00+00',
    '2026-09-01 00:00:00+00'
), (
    'f0000000-0000-0000-0000-000000000003'::uuid,
    'd0000000-0000-0000-0000-000000000003'::uuid,
    1,
    'a0000000-0000-0000-0000-000000000003'::uuid,
    'draft',
    '2026-09-15 00:00:00+00',
    '2026-09-15 00:00:00+00',
    '2026-09-15 00:00:00+00'
);

-- 5. Insert Curriculum Weeks (while versions are draft)
INSERT INTO academy.curriculum_weeks (
    id,
    curriculum_version_id,
    position,
    title,
    summary,
    created_at,
    updated_at
) VALUES 
('10000000-0000-0000-0000-000000000001'::uuid, 'f0000000-0000-0000-0000-000000000001'::uuid, 1, 'Memory Models & Concurrency', 'Goroutines, lock-free patterns, atomic instructions and sync primitives in Go and Rust.', '2026-09-01 00:00:00+00', '2026-09-01 00:00:00+00'),
('10000000-0000-0000-0000-000000000002'::uuid, 'f0000000-0000-0000-0000-000000000001'::uuid, 2, 'Network Protocols & RPC', 'Deep dive into TCP, HTTP/2 multiplexing, binary protocols, and high-performance gRPC servers.', '2026-09-01 00:00:00+00', '2026-09-01 00:00:00+00'),
('10000000-0000-0000-0000-000000000003'::uuid, 'f0000000-0000-0000-0000-000000000001'::uuid, 3, 'Consensus & Raft Implementation', 'Building leader election, log replication, safety invariants, and state machine transitions.', '2026-09-01 00:00:00+00', '2026-09-01 00:00:00+00'),
('10000000-0000-0000-0000-000000000004'::uuid, 'f0000000-0000-0000-0000-000000000002'::uuid, 1, 'Linux Namespaces & Container Internals', 'Cgroups v2, network namespaces, overlayfs, and writing a minimal container runtime in Go.', '2026-09-01 00:00:00+00', '2026-09-01 00:00:00+00'),
('10000000-0000-0000-0000-000000000005'::uuid, 'f0000000-0000-0000-0000-000000000002'::uuid, 2, 'Kubernetes Operator Architecture', 'Writing CRDs, informers, work queues, reconciliation loops, and admission webhooks.', '2026-09-01 00:00:00+00', '2026-09-01 00:00:00+00'),
('10000000-0000-0000-0000-000000000006'::uuid, 'f0000000-0000-0000-0000-000000000003'::uuid, 1, 'Telemetry Pipelines & Instrumentation', 'OpenTelemetry SDK, context propagation, structured metrics, and distributed tracing.', '2026-09-15 00:00:00+00', '2026-09-15 00:00:00+00');

-- 6. Insert Curriculum Reviews & Approve Versions
INSERT INTO academy.curriculum_reviews (
    id,
    curriculum_version_id,
    decision,
    reviewer_user_id,
    feedback,
    decided_at
) VALUES (
    'b0000000-0000-0000-0000-000000000001'::uuid,
    'f0000000-0000-0000-0000-000000000001'::uuid,
    'approved',
    'a0000000-0000-0000-0000-000000000099'::uuid,
    'Approved by Academic Review Board.',
    '2026-09-05 12:00:00+00'
), (
    'b0000000-0000-0000-0000-000000000002'::uuid,
    'f0000000-0000-0000-0000-000000000002'::uuid,
    'approved',
    'a0000000-0000-0000-0000-000000000099'::uuid,
    'Approved by Academic Review Board.',
    '2026-09-05 12:00:00+00'
), (
    'b0000000-0000-0000-0000-000000000003'::uuid,
    'f0000000-0000-0000-0000-000000000003'::uuid,
    'approved',
    'a0000000-0000-0000-0000-000000000099'::uuid,
    'Approved by Academic Review Board.',
    '2026-09-20 12:00:00+00'
);

UPDATE academy.curriculum_versions
SET status = 'approved',
    status_changed_at = '2026-09-05 12:00:00+00',
    submitted_at = '2026-09-02 10:00:00+00',
    approved_at = '2026-09-05 12:00:00+00',
    latest_review_id = 'b0000000-0000-0000-0000-000000000001'::uuid,
    updated_at = '2026-09-05 12:00:00+00'
WHERE id = 'f0000000-0000-0000-0000-000000000001'::uuid;

UPDATE academy.curriculum_versions
SET status = 'approved',
    status_changed_at = '2026-09-05 12:00:00+00',
    submitted_at = '2026-09-02 10:00:00+00',
    approved_at = '2026-09-05 12:00:00+00',
    latest_review_id = 'b0000000-0000-0000-0000-000000000002'::uuid,
    updated_at = '2026-09-05 12:00:00+00'
WHERE id = 'f0000000-0000-0000-0000-000000000002'::uuid;

UPDATE academy.curriculum_versions
SET status = 'approved',
    status_changed_at = '2026-09-20 12:00:00+00',
    submitted_at = '2026-09-18 10:00:00+00',
    approved_at = '2026-09-20 12:00:00+00',
    latest_review_id = 'b0000000-0000-0000-0000-000000000003'::uuid,
    updated_at = '2026-09-20 12:00:00+00'
WHERE id = 'f0000000-0000-0000-0000-000000000003'::uuid;

-- 7. Transition Courses to Published
UPDATE academy.courses
SET status = 'published',
    published_curriculum_version_id = 'f0000000-0000-0000-0000-000000000001'::uuid,
    published_at = '2026-09-10 12:00:00+00',
    status_changed_at = '2026-09-10 12:00:00+00',
    updated_at = '2026-09-10 12:00:00+00'
WHERE id = 'd0000000-0000-0000-0000-000000000001'::uuid;

UPDATE academy.courses
SET status = 'published',
    published_curriculum_version_id = 'f0000000-0000-0000-0000-000000000002'::uuid,
    published_at = '2026-09-10 12:00:00+00',
    status_changed_at = '2026-09-10 12:00:00+00',
    updated_at = '2026-09-10 12:00:00+00'
WHERE id = 'd0000000-0000-0000-0000-000000000002'::uuid;

UPDATE academy.courses
SET status = 'published',
    published_curriculum_version_id = 'f0000000-0000-0000-0000-000000000003'::uuid,
    published_at = '2026-09-25 12:00:00+00',
    status_changed_at = '2026-09-25 12:00:00+00',
    updated_at = '2026-09-25 12:00:00+00'
WHERE id = 'd0000000-0000-0000-0000-000000000003'::uuid;

COMMIT;
