# 🏭 adoRAGable

> **The adorable way to build production-ready RAG systems**

Transform your documents into intelligent search systems in minutes, not months. Built for non-technical professionals who understand the value of AI.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)](https://nextjs.org/)

## ✨ What is adoRAGable?

**adoRAGable** is a production RAG (Retrieval-Augmented Generation) factory that generates complete, enterprise-grade intelligent search systems from your requirements. Think "WordPress for RAG systems" - powerful, professional, but accessible to everyone.

### 🎯 **From This:**
"I have Excel files with sales data and want my team to ask questions in plain English"

### 🚀 **To This:**
A complete production system with:
- ✅ Smart search interface
- ✅ Secure cloud hosting  
- ✅ Auto-scaling infrastructure
- ✅ 99.9% uptime monitoring
- ✅ Bank-level security

**Time:** 5 minutes | **Cost:** $30-50/month | **Technical knowledge:** None required

## 🌟 Key Features

### 🧠 **Intelligent System Generation**
- **Multi-format support:** Excel, PDF, Word, CSV, web content
- **Smart architecture selection:** Optimized for your data size and user count
- **Business logic validation:** Prevents common configuration mistakes
- **Cost optimization:** Automatic recommendations to fit your budget

### 👤 **Non-Technical User Focus**
- **Guided tutorials:** Step-by-step walkthroughs with business examples
- **Plain English:** No technical jargon, business-focused language
- **Visual progress:** Real-time feedback with business impact metrics
- **Auto-recovery:** Self-healing system with friendly error messages

### 🏗️ **Production-Grade Output**
- **Complete stack:** Frontend + Backend + Database + Infrastructure
- **Multi-cloud deployment:** AWS, GCP, Azure support
- **Enterprise security:** SOC2, GDPR, HIPAA compliance options
- **Auto-scaling:** Handles growth from 5 to 5000 users automatically

### 🔧 **Developer-Friendly (Optional)**
- **Generated code:** Clean, documented, maintainable
- **Modern stack:** Next.js, FastAPI, Docker, Terraform
- **CI/CD ready:** GitHub Actions, testing, monitoring included
- **Extensible:** Easy to customize and extend

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Internet connection
- 5 minutes of your time

### 1. Clone and Install
```bash
git clone https://github.com/FrancyJGLisboa/adoRAGaBLE.git
cd adoRAGaBLE
npm install
```

### 2. Get API Keys
```bash
# Copy environment template
cp .env.example .env

# Add your keys (see API Keys section below)
# E2B_API_KEY=your_key_here (required)
# ANTHROPIC_API_KEY=your_key_here (required)
```

### 3. Start Building
```bash
npm run dev
# Open http://localhost:3000/rag-factory
```

### 4. Follow the Wizard
1. **Upload your files** (Excel, PDF, etc.)
2. **Answer simple questions** about your needs
3. **Get your system** ready to deploy
4. **Go live** with one click

## 💡 Use Cases

### 📊 **Business Analytics**
"Our sales team has hundreds of Excel reports. Now they can ask 'What were Q3 sales in the Northeast?' and get instant answers."

### 📋 **Customer Support** 
"Upload our knowledge base and FAQs. Customers get instant, accurate answers 24/7."

### 🏢 **Internal Knowledge**
"Company policies, procedures, and documents become searchable. 'What's our remote work policy?' gets answered immediately."

### 📚 **Research & Documentation**
"Academic papers, research documents, and reports become instantly searchable with context-aware answers."

## 🔑 API Keys Needed

### Required
- **E2B_API_KEY:** For secure code execution ([Get it free](https://e2b.dev))
- **ANTHROPIC_API_KEY:** For AI generation ([Get it here](https://console.anthropic.com))

### Optional
- **FIRECRAWL_API_KEY:** For web content import ([Get it here](https://firecrawl.dev))
- **OPENAI_API_KEY:** Backup AI provider ([Get it here](https://platform.openai.com))

**Monthly cost:** Typically $30-50 for most businesses

## 📁 Project Structure

```
adoRAGaBLE/
├── app/                          # Next.js app router
│   ├── rag-factory/             # Main RAG Factory interface
│   └── api/                     # API endpoints
├── components/                   # React components
│   ├── GuidedTutorial.tsx       # User onboarding
│   ├── VisualFeedback.tsx       # Progress indicators
│   └── ui/                      # UI primitives
├── lib/                         # Core libraries
│   └── rag-factory/            # RAG Factory engine
│       ├── core.ts             # Main orchestration
│       ├── templates/          # System templates
│       ├── validation.ts       # Input validation
│       └── health-monitor.ts   # System monitoring
├── test/                        # Test suites
│   └── rag-factory/            # Claude Flow Swarm tests
└── CLAUDE.md                   # AI assistant guidance
```

## 🧪 Testing

adoRAGable includes comprehensive testing with Claude Flow Swarm:

```bash
# Run basic tests
npm test

# Run comprehensive production readiness test
npm run test:production

# Run Claude Flow Swarm tests (advanced)
npm run test:swarm
```

## 🎯 Business Impact

### Time Savings
- **Before:** 3-6 months development time
- **After:** 5 minutes generation time
- **Savings:** 99%+ time reduction

### Cost Savings  
- **Before:** $50K-200K development cost
- **After:** $30-50/month operating cost
- **Savings:** 95%+ cost reduction

### Team Impact
- **No technical team needed**
- **Self-service for business users**
- **Instant access to company knowledge**
- **24/7 availability**

## 🔒 Security & Compliance

- ✅ **Data encryption** at rest and in transit
- ✅ **SOC 2 compliance** options
- ✅ **GDPR compliance** built-in
- ✅ **HIPAA compliance** available
- ✅ **Role-based access** control
- ✅ **Audit logging** included
- ✅ **Private cloud** deployment options

## 🌍 Deployment Options

### Cloud Platforms
- **AWS:** ECS, Lambda, OpenSearch
- **Google Cloud:** Cloud Run, Vertex AI
- **Azure:** Container Instances, Cognitive Search
- **Multi-cloud:** Automatic failover and load balancing

### Deployment Methods
- **One-click cloud:** Fully managed, no setup
- **Docker:** Self-hosted containers
- **Kubernetes:** Enterprise orchestration
- **Serverless:** Pay-per-use scaling

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Development Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built on [Open Lovable](https://github.com/mendableai/open-lovable) by the Mendable team
- Powered by [E2B](https://e2b.dev) for secure code execution
- Uses [Claude](https://anthropic.com) for intelligent generation
- Inspired by the need to democratize AI for business users

## 💬 Support

- 📧 **Email:** support@adoragable.dev
- 💬 **Discussions:** [GitHub Discussions](https://github.com/FrancyJGLisboa/adoRAGaBLE/discussions)
- 🐛 **Issues:** [GitHub Issues](https://github.com/FrancyJGLisboa/adoRAGaBLE/issues)
- 📖 **Documentation:** [docs.adoragable.dev](https://docs.adoragable.dev)

---

<div align="center">

**Made with ❤️ for non-technical professionals who understand the power of AI**

[Get Started](https://github.com/FrancyJGLisboa/adoRAGaBLE#-quick-start) • 
[Documentation](https://docs.adoragable.dev) • 
[Examples](https://github.com/FrancyJGLisboa/adoRAGaBLE/tree/main/examples) • 
[Community](https://github.com/FrancyJGLisboa/adoRAGaBLE/discussions)

</div>