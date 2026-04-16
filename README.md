# GST Invoice Generator

A full-stack GST Tax Invoice application for Indian businesses. Create professional invoices with automated GST calculations, PDF export, and multi-company support.

![.NET](https://img.shields.io/badge/.NET-9.0-purple) ![Angular](https://img.shields.io/badge/Angular-19-red) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)

## Features

- Multi-company support with separate invoice numbering
- Customer management per company
- Automated GST calculation (CGST+SGST for intra-state, IGST for inter-state)
- Auto-generated invoice numbers (e.g., SKR/04/25-26)
- Amount in words (Indian number system - Lakh, Crore)
- Professional PDF invoice download
- Invoice status tracking (Draft / Sent / Paid)
- Revenue charts and dashboard analytics
- Edit invoices with status updates
- Bank details and Terms & Conditions on invoices

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | .NET 9 Minimal API |
| Frontend | Angular 19 + Tailwind CSS + Chart.js |
| Database | PostgreSQL 16 |
| PDF | QuestPDF |
| Container | Docker + Docker Compose |

---

## Quick Start (Docker - Recommended)

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

```bash
git clone https://github.com/YOUR_USERNAME/invoice-generator.git
cd invoice-generator
docker-compose up --build
```

That's it! Open:
- **App:** http://localhost:4200
- **API Swagger:** http://localhost:5062/swagger

---

## Manual Setup (Without Docker)

### Prerequisites

- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- [Node.js 20+](https://nodejs.org/)
- [PostgreSQL 16](https://www.postgresql.org/download/)

### Step 1: Database

Create a PostgreSQL database (or the app will create it automatically):

```sql
CREATE DATABASE "InvoiceApp";
```

### Step 2: Backend

```bash
cd backend

# Update connection string in appsettings.json if needed
# Default: Host=localhost;Port=5432;Database=InvoiceApp;Username=postgres;Password=Pass@123

dotnet restore
dotnet run --project InvoiceApp.API --urls "http://localhost:5062"
```

The API will auto-create tables on first run. Swagger UI: http://localhost:5062/swagger

### Step 3: Frontend

```bash
cd frontend/invoice-app
npm install
ng serve --open
```

App opens at http://localhost:4200

---

## How to Use

### 1. Create a Company
Go to **Companies** > **+ Add Company**. Fill in:
- Company name, address, phone, email
- GSTIN, PAN, State Code, State Name
- Invoice Prefix (e.g., `SKR` for invoices like `SKR/04/25-26`)
- Bank details (shown on invoices)
- Terms & Conditions (shown on invoices)

### 2. Add Customers
From Dashboard, click **Manage Customers** > **+ Add Customer**. Fill in:
- Customer name, address, GSTIN
- GST State and State Code (determines CGST+SGST vs IGST)

### 3. Create Invoices
Click **+ New Invoice**:
- Select customer (GST type auto-detected)
- Add line items with SAC/HSN code, quantity, rate
- GST calculates automatically in real-time
- Save as Draft, then update status to Sent/Paid later

### 4. Download PDF
Open any invoice > click **Download PDF** to get a professional tax invoice PDF.

---

## GST Calculation Logic

| Scenario | Tax Applied |
|----------|-------------|
| Company state = Customer state | CGST (half rate) + SGST (half rate) |
| Company state ≠ Customer state | IGST (full rate) |

Example with 18% GST on Rs. 10,000:
- **Intra-state:** CGST 9% (Rs. 900) + SGST 9% (Rs. 900) = Rs. 11,800
- **Inter-state:** IGST 18% (Rs. 1,800) = Rs. 11,800

---

## Project Structure

```
invoice-generator/
├── backend/
│   ├── InvoiceApp.API/            # Minimal API endpoints
│   ├── InvoiceApp.Core/           # Entities, DTOs, Interfaces
│   ├── InvoiceApp.Infrastructure/ # EF Core, Repositories, Services, PDF
│   └── Dockerfile
├── frontend/
│   └── invoice-app/               # Angular 19 app
│       ├── src/app/features/      # Dashboard, Company, Customer, Invoice
│       ├── src/app/services/      # API service
│       └── Dockerfile
├── docker-compose.yml             # One-command setup
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/companies | List all companies |
| POST | /api/companies | Create company |
| GET | /api/companies/{id} | Get company |
| PUT | /api/companies/{id} | Update company |
| DELETE | /api/companies/{id} | Delete company |
| GET | /api/customers/company/{companyId} | List customers |
| POST | /api/customers | Create customer |
| PUT | /api/customers/{id} | Update customer |
| DELETE | /api/customers/{id} | Delete customer |
| GET | /api/invoices/company/{companyId} | List invoices |
| POST | /api/invoices | Create invoice (auto GST + numbering) |
| GET | /api/invoices/{id} | Get invoice with items |
| PUT | /api/invoices/{id} | Update invoice |
| DELETE | /api/invoices/{id} | Delete invoice |
| GET | /api/invoices/{id}/pdf | Download invoice PDF |

---

## Configuration

### Database Connection

**Option 1:** Edit `backend/InvoiceApp.API/appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=InvoiceApp;Username=postgres;Password=YOUR_PASSWORD"
  }
}
```

**Option 2:** Set environment variable:
```bash
export DATABASE_URL="Host=localhost;Port=5432;Database=InvoiceApp;Username=postgres;Password=YOUR_PASSWORD"
```

### API URL (Frontend)

The frontend auto-detects:
- **localhost** → calls `http://localhost:5062/api`
- **production** → calls `/api` (proxied via nginx)

---

## License

MIT
