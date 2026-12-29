import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './Layout.jsx';
import { Home, Services, Service, Contact, NotFound, ProjectFitGuide } from './pages.jsx';
import { About, Industries, IndustryDetail, Portfolio, CaseStudies, CaseStudyDetail, ProjectCaseStudy, Projects, Team, Careers } from './company.jsx';
import { Blog, BlogDetails, Testimonials, Faq, Quote, Consultation } from './extra.jsx';
import { Protected, Register, Login, PasswordReset, UserDashboard, AdminDashboard, ContentPreview } from './account.jsx';
import { Search } from './search.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:slug" element={<Service />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/password-reset" element={<PasswordReset />} />
        <Route path="/password-reset/:token" element={<PasswordReset />} />
        <Route path="/dashboard" element={<Protected role="user"><UserDashboard /></Protected>} />
        <Route path="/admin" element={<Protected role="admin"><AdminDashboard /></Protected>} />
        <Route path="/admin/inquiries" element={<Protected role="admin"><AdminDashboard /></Protected>} />
        <Route path="/admin/content/:type/:id" element={<Protected role="admin"><ContentPreview /></Protected>} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogDetails />} />
        <Route path="/testimonials" element={<Testimonials />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/quote" element={<Quote />} />
        <Route path="/consultation" element={<Consultation />} />
        <Route path="/project-fit" element={<ProjectFitGuide />} />
        <Route path="/about" element={<About />} />
        <Route path="/industries" element={<Industries />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/case-studies" element={<CaseStudies />} />
        <Route path="/case-studies/project/:id" element={<ProjectCaseStudy />} />
        <Route path="/case-studies/:slug" element={<CaseStudyDetail />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/industries/:slug" element={<IndustryDetail />} />
        <Route path="/team" element={<Team />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/search" element={<Search />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </BrowserRouter>
);
