# Network Diagrams

> Source: derived from [12_Deployment/AWS.md](../../12_Deployment/AWS.md), [10_DevOps/Terraform.md](../../10_DevOps/Terraform.md), and [04_Architecture/DeploymentArchitecture.md](../../04_Architecture/DeploymentArchitecture.md). This is the network/VPC-level detail that sits beneath [diagrams/Deployment/](../Deployment/)'s service-level topology — new content, not a re-export, since a dedicated network diagram didn't exist as narrative prose elsewhere. Treat this as the starting point for the Terraform `vpc` module design, not yet a finalized network security review.

## VPC Topology (Phase 1-3, Single Region)

```mermaid
graph TD
    subgraph "AWS ap-south-1 VPC"
        subgraph "Public Subnets (Multi-AZ)"
            ALB[Application Load Balancer / Ingress]
            NAT[NAT Gateway]
        end
        subgraph "Private Subnets - Application Tier (Multi-AZ)"
            EKS[EKS Cluster - all 12 services]
        end
        subgraph "Private Subnets - Data Tier (Multi-AZ)"
            RDS[(RDS PostgreSQL - Multi-AZ)]
            REDIS[(ElastiCache Redis)]
        end
    end
    Internet((Internet)) --> ALB
    ALB --> EKS
    EKS --> NAT --> Internet
    EKS --> RDS
    EKS --> REDIS
```

## Network Segmentation Principles

- **Public subnets** hold only the load balancer/ingress and NAT gateway — no service or database is directly internet-reachable, consistent with [07_Security/OWASP.md](../../07_Security/OWASP.md) A05 (Security Misconfiguration).
- **Application tier (EKS)** sits in private subnets, reachable only via the load balancer; egress to the internet (e.g., UPI gateway callbacks, SMS/push provider calls per [12_Deployment/AWS.md](../../12_Deployment/AWS.md)) goes through the NAT gateway, not a direct public IP.
- **Data tier (RDS, Redis)** is the most restricted — reachable only from the application tier's security group, never from public subnets or the internet directly. This is the network-level enforcement of [09_Backend/DatabaseAccess.md](../../09_Backend/DatabaseAccess.md) and the general principle that payments-service data deserves the tightest access controls ([PCI.md](../../07_Security/PCI.md)).
- **Security groups**, not just subnet placement, enforce least-privilege service-to-service and service-to-data communication — e.g., only ride-service and pricing-service security groups are permitted to reach Redis, matching [09_Backend/Caching.md](../../09_Backend/Caching.md)'s actual cache consumers.

## Cross-Region (Disaster Recovery)

```mermaid
graph LR
    subgraph "Primary: ap-south-1"
        VPC1[VPC - Production]
    end
    subgraph "Secondary Region (DR)"
        VPC2[VPC - Standby, provisioned via Terraform on failover]
    end
    VPC1 -.->|Cross-region snapshot replication| VPC2
```

See [13_Operations/DisasterRecovery.md](../../13_Operations/DisasterRecovery.md) for the full failover procedure this diagram supports.

## Open Item

This diagram is a starting design, not yet a completed network security review — CIDR ranges, exact security group rules, and WAF/DDoS protection specifics should be finalized as part of [10_DevOps/Terraform.md](../../10_DevOps/Terraform.md) module implementation, not assumed final from this narrative sketch alone.
