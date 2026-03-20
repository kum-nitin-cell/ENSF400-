# Software Requirements Specification (SRS) - Activity Sequencing

## Table of Contents
- [Part 1: Activity Definition and Sequencing](#part-1-activity-definition-and-sequencing)
- [Part 2: Network Diagram and Critical Path](#part-2-network-diagram-and-critical-path)

---

## Part 1: Activity Definition and Sequencing 
 
| Activity ID | Activity Name | Related WBS ID | Description | Duration (Days) | Predecessors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A1** | Create use case diagrams | 1.1.2 | Model the main Guest and Registered user interactions with the system | 2 | — |
| **A2** | Draw UML activity diagrams | 1.1.3 | Create flowcharts showing the logical progression of interview sessions, including start, pause, resume, AI latency handling, and feedback loops | 3 | A1 |
| **A3** | Model UML class diagrams | 1.1.4 | Define the object-oriented structure for the main system components such as User, Session, Transcript, and Content, while mapping to secure data storage requirements. | 3 | A2 |
| **A4** | Design UI/UX wireframes | 1.1.1 | Create and finalize visual layouts for the core screens including Login, Dashboard, Interview, and Summary. | 4 | A3 |
| **A5** | Build user authentication interface | 1.2.1 | Develop the frontend sign-up, login, and password reset screens with proper validation and secure handling of user credentials | 4 | A3 |
| **A6** | Build document upload UI | 1.2.2 | Develop the frontend interface for uploading or pasting resumes and job descriptions, including status cards and file restrictions. | 3 | A3 |
| **A7** | Build interview session dashboard | 1.2.3 | Implement the active interview interface that displays questions sequentially, manages the timer, and captures user responses. | 5 | A5 |
| **A8** | Build feedback and transcript viewer | 1.2.4 | Implement the frontend summary and history views for transcripts, scores, strengths, and trends. | 4 | A6 |
| **A9** | Implement authentication and security API | 1.3.1 | Develop backend authentication logic, password hashing, session token management, and RBAC enforcement. | 5 | A5 |
| **A10** | Set up and Initiate database | 1.3.2 | Install, configure, and initialize the database system and create the main database environment. | 1 | A3 |
| **A11** | Design Database Schema | 1.3.2 | Define tables, attributes, relationships, keys, and constraints for structured data storage. | 2 | A10 |
| **A12** | Implement Database layer | 1.3.2 | Develop application code to interact with the database and perform CRUD operations. | 3 | A11 |
| **A13** | Integrate external LLM system | 1.3.3 | Implement backend communication with the external LLM to generate interview prompts and evaluate user answers. | 6 | A12 |
| **A14** | Implement document parsing system | 1.3.4 | Build the backend text extraction service for uploaded PDF and DOCX documents. | 4 | A3 |
| **A15** | Write and run unit tests | 1.4.1 | Develop and execute automated unit tests for authentication, session logic, parsing, and feedback formatting using mocked LLM calls. | 5 | A4, A7, A8, A9, A13, A14 |
| **A16** | Run frontend integration testing | 1.4.2 | Execute integration and end-to-end tests for the main user flows including login, upload, interview session, summary, and history. | 4 | A15 |
| **A17** | Perform security and privacy analysis | 1.4.3 | Conduct security review and threat modeling for authentication, RBAC, session handling, uploads, and storage of resumes and transcripts. | 3 | A16 |
| **A18** | Execute regression testing | 1.4.4 | Re-run core workflows after changes to verify that authentication, upload, session flow, feedback, and history continue to work correctly. | 3 | A17 |

---

## Part 2: Network Diagram and Critical Path 
 
### Activity-on-Arrow Network Diagram (AOA) 
We have drawn a rough AOA diagram from evaluating the critical time path, and the diagram is as follows: 

```mermaid
graph TD
    %% Define Activity Nodes
    A1["A1: Use Case<br/>(2d)"]
    A2["A2: Activity<br/>(3d)"]
    A3["A3: Class<br/>(3d)"]
    
    A4["A4: Wireframes<br/>(4d)"]
    A5["A5: Auth UI<br/>(4d)"]
    A6["A6: Upload UI<br/>(3d)"]
    A10["A10: DB Setup<br/>(1d)"]
    A14["A14: Parsing<br/>(4d)"]
    
    A7["A7: Session Dashboard<br/>(5d)"]
    A9["A9: Auth API<br/>(5d)"]
    
    A8["A8: Feedback Viewer<br/>(4d)"]
    
    A11["A11: DB Schema<br/>(2d)"]
    A12["A12: DB Layer<br/>(3d)"]
    A13["A13: LLM Integration<br/>(6d)"]
    
    A15["A15: Unit Tests<br/>(5d)"]
    A16["A16: Integration<br/>(4d)"]
    A17["A17: Security<br/>(3d)"]
    A18["A18: Regression<br/>(3d)"]

    %% Define Relationships
    A1 --> A2
    A2 --> A3
    
    A3 --> A4
    A3 --> A5
    A3 --> A6
    A3 -->|Critical| A10
    A3 --> A14
    
    A5 --> A7
    A5 --> A9
    
    A6 --> A8
    
    A10 -->|Critical| A11
    A11 -->|Critical| A12
    A12 -->|Critical| A13
    
    %% Convergence to Testing (A15)
    A4 --> A15
    A7 --> A15
    A8 --> A15
    A9 --> A15
    A13 -->|Critical| A15
    A14 --> A15
    
    A15 -->|Critical| A16
    A16 -->|Critical| A17
    A17 -->|Critical| A18

    %% Styling
    classDef critical fill:#f9d0c4,stroke:#e06666,stroke-width:3px;
    class A1,A2,A3,A10,A11,A12,A13,A15,A16,A17,A18 critical;
```

> [!CAUTION]
> **Critical Path:**
> Start → A1 → A2 → A3 → A10 → A11 → A12 → A13 → A15 → A16 → A17 → A18 → Finish (35 Days)

> [!IMPORTANT]
> **Total Project Duration** based on the critical path: 
> `2 + 3 + 3 + 1 + 2 + 3 + 6 + 0 + 5 + 4 + 3 + 3 = 35` Days

**Dependency Diagram Reference:** 
[View External Flowchart (Draw.io)](https://drive.google.com/file/d/1sSA-2qhJB__JU-KdPoHUECVrs9u5UGiR/view?usp=sharing) 
