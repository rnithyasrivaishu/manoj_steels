import React, { useEffect } from 'react';
import { Shield, Lock, Eye, Trash2, Phone, Database, Bell, Globe, UserCheck, Building2 } from 'lucide-react';

const Section = ({ icon: Icon, number, title, children }) => (
  <section>
    <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200">
      <div className="w-9 h-9 bg-blue-700 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon size={17} className="text-white" />
      </div>
      <h2 className="text-lg md:text-xl font-bold text-gray-900">
        {number}. {title}
      </h2>
    </div>
    <div className="text-gray-600 leading-relaxed space-y-3 text-[15px]">
      {children}
    </div>
  </section>
);

const BulletItem = ({ children }) => (
  <div className="flex items-start gap-2.5 text-gray-600">
    <span className="mt-[6px] w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0" />
    <span>{children}</span>
  </div>
);

const PrivacyPolicy = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const lastUpdated = 'July 1, 2026';

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="bg-blue-800 text-white px-8 py-12 rounded-t-2xl text-center">
          <div className="w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-white/20">
            <Shield size={30} className="text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3">Privacy Policy</h1>
          <p className="text-blue-200 text-[15px] max-w-xl mx-auto leading-relaxed">
            Manoj Steels is committed to protecting your personal information and your right to privacy.
          </p>
          <p className="mt-4 text-blue-300 text-sm font-medium">
            Last Updated: {lastUpdated}
          </p>
        </div>

        {/* Intro */}
        <div className="bg-blue-700 px-8 py-4">
          <p className="text-blue-100 text-sm leading-relaxed text-center">
            This Privacy Policy explains how <strong className="text-white">Manoj Steels</strong> collects,
            uses, and protects your information when you use our mobile application and services.
            By using our application, you agree to the terms described in this policy.
          </p>
        </div>

        {/* Body */}
        <div className="bg-white rounded-b-2xl shadow-md border border-gray-100 px-6 py-10 md:px-12 md:py-14 space-y-12">

          {/* About */}
          <Section icon={Building2} number="1" title="About Manoj Steels">
            <p>
              Manoj Steels is a trusted building materials supplier based in Gobi, Tamil Nadu, India.
              We specialise in providing a wide range of high-quality construction materials including
              TMT steel bars, cement, blue metals, kadapa stones, ready-mix concrete, building blocks,
              tile adhesives, and other structural products.
            </p>
            <p>
              Established with a commitment to quality and customer service, Manoj Steels serves
              individual homebuilders, contractors, and commercial construction projects across the region.
              Our application enables customers, employees, and administrators to manage orders, inventory,
              tokens, attendance, and deliveries in a streamlined and efficient manner.
            </p>
            <div className="mt-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="font-semibold text-gray-800 text-sm mb-2">Business Details</p>
              <div className="space-y-1.5 text-sm text-gray-600">
                <p><span className="font-semibold text-gray-800">Business Name:</span> Manoj Steels</p>
                <p><span className="font-semibold text-gray-800">Type:</span> Building Materials Supplier</p>
                <p><span className="font-semibold text-gray-800">Location:</span> 201, Sathy Aathani Main Road, T N Palayam, Gobi — 638506</p>
                <p><span className="font-semibold text-gray-800">Contact:</span> +91 93644 76444</p>
                <p><span className="font-semibold text-gray-800">Email:</span> mailtoabms@gmail.com</p>
              </div>
            </div>
          </Section>

          {/* 2 */}
          <Section icon={Database} number="2" title="Information We Collect">
            <p>
              We collect the following personal information when you register and use our application:
            </p>
            <div className="mt-3 grid sm:grid-cols-2 gap-3">
              {[
                ['Full Name', 'Manoj'],
                ['Phone Number', '9364476444'],
                ['Address', '201, Sathy Aathani Main Road, T N Palayam, Gobi — 638506'],
                ['Password', '123456'],
                ['User Role', 'Determines access levels and platform permissions'],
                ['Order History', 'Comprehensive logs of purchases and transaction details'],
              ].map(([title, desc]) => (
                <div key={title} className="bg-gray-50 border border-gray-200 rounded-xl p-3.5">
                  <p className="font-semibold text-gray-800 text-sm">{title}</p>
                  <p className="text-gray-500 text-xs mt-1 leading-snug">{desc}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* 3 */}
          <Section icon={Eye} number="3" title="How We Use Your Information">
            <p>The information we collect is used strictly for the following purposes:</p>
            <div className="mt-3 space-y-2">
              {[
                'To create and manage your user account',
                'To process orders, tokens, and transactions within the application',
                'To send order confirmations and updates',
                'To enable employees to manage inventory and attendance records',
                'To generate invoices and business reports',
                'To respond to customer support queries',
                'To improve application features and user experience',
                'To comply with applicable legal and regulatory requirements',
              ].map((item) => (
                <BulletItem key={item}>{item}</BulletItem>
              ))}
            </div>
          </Section>

          {/* 4 */}
          <Section icon={UserCheck} number="4" title="Login and Authentication">
            <p>
              Our application requires users to authenticate using a registered phone number and password.
              Authentication is handled through a secure backend API. Role-based access controls are applied
              to ensure each user can only access the features relevant to their role.
            </p>
            <div className="mt-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="font-semibold text-gray-800 text-sm mb-2">User Access Levels</p>
              <div className="space-y-1.5 text-sm text-gray-600">
                <p><span className="font-semibold text-gray-800">Admin</span> — Full access to all features including inventory, orders, attendance, and settings.</p>
                <p><span className="font-semibold text-gray-800">Employee</span> — Access to assigned tasks, token management, and attendance.</p>
                <p><span className="font-semibold text-gray-800">Customer</span> — Access to browse products and place orders.</p>
                <p><span className="font-semibold text-gray-800">User</span> — Basic access to view products and manage account profile.</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-gray-600">
              Session data is stored locally on your device. You can log out at any time to clear your active session.
            </p>
          </Section>

          {/* 5 */}
          <Section icon={Globe} number="5" title="Information Sharing and Disclosure">
            <p>
              We do not sell, rent, or share your personal information with any third party for marketing
              or commercial purposes. Your information may be disclosed only in the following circumstances:
            </p>
            <div className="mt-3 space-y-2">
              {[
                'To our backend API service for processing login requests and transactions',
                'For order notifications and communications through authorised messaging services',
                'When required by law, court order, or government authority',
                'To protect the legal rights and security of Manoj Steels or its users',
              ].map((item) => (
                <BulletItem key={item}>{item}</BulletItem>
              ))}
            </div>
          </Section>

          {/* 6 */}
          <Section icon={Database} number="6" title="Data Retention">
            <p>
              We retain your personal data for as long as your account remains active or as necessary
              to provide our services. The following data is stored on your device:
            </p>
            <div className="mt-3 space-y-2">
              {[
                'Login session data — cleared automatically when you log out',
                'Cart and order preferences — stored in your device\'s local storage',
                'User profile information — removed upon account deletion',
              ].map((item) => (
                <BulletItem key={item}>{item}</BulletItem>
              ))}
            </div>
          </Section>

          {/* 7 */}
          <Section icon={Trash2} number="7" title="Account Deletion and Data Removal">
            <p>
              You have the right to request the deletion of your account and all associated personal data
              at any time. Upon receiving a valid request, we will permanently remove your data within
              7 business days.
            </p>
            <div className="mt-4 bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-700">
              <p className="font-semibold text-gray-800 mb-2">To request account deletion, contact us at:</p>
              <p>Email: <span className="text-blue-700 font-medium">mailtoabms@gmail.com</span></p>
              <p className="mt-1">Phone: <span className="font-medium">+91 93644 76444</span></p>
            </div>
          </Section>

          {/* 8 */}
          <Section icon={Lock} number="8" title="Security">
            <p>
              We implement industry-standard technical and organisational measures to protect
              your personal information from unauthorised access, alteration, or disclosure:
            </p>
            <div className="mt-3 space-y-2">
              {[
                'Passwords are encrypted and never stored in plain text',
                'All API communications are transmitted over HTTPS',
                'Access to sensitive data is restricted based on user role',
                'Session tokens are invalidated upon logout',
                'Security practices are reviewed and updated on a regular basis',
              ].map((item) => (
                <BulletItem key={item}>{item}</BulletItem>
              ))}
            </div>
          </Section>

          {/* 9 */}
          <Section icon={Bell} number="9" title="Notifications and Communications">
            <p>We may send you the following types of communications:</p>
            <div className="mt-3 space-y-2">
              {[
                'Order confirmations and status updates',
                'Token generation and queue notifications',
                'Account security alerts',
                'Notifications regarding significant updates to this policy',
              ].map((item) => (
                <BulletItem key={item}>{item}</BulletItem>
              ))}
            </div>
            <p className="mt-3 text-sm">
              You may opt out of non-essential communications by contacting our support team.
            </p>
          </Section>

          {/* 10 */}
          <Section icon={Shield} number="10" title="Children's Privacy">
            <p>
              Our application is not intended for use by individuals under the age of 13. We do not
              knowingly collect personal information from children. If you believe that a child has
              provided personal data through our application, please contact us immediately and we
              will take prompt action to remove such information.
            </p>
          </Section>

          {/* 11 */}
          <Section icon={Globe} number="11" title="Changes to This Policy">
            <p>
              We reserve the right to update this Privacy Policy at any time. When changes are made,
              we will revise the "Last Updated" date at the top of this document. For material changes,
              we will provide notice through the application or via direct communication. Continued use
              of our application following the posting of changes constitutes your acceptance of
              the updated policy.
            </p>
          </Section>

          {/* Contact */}
          <section className="border-t border-gray-200 pt-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 bg-blue-700 rounded-lg flex items-center justify-center flex-shrink-0">
                <Phone size={17} className="text-white" />
              </div>
              <h2 className="text-lg md:text-xl font-bold text-gray-900">Contact Us</h2>
            </div>
            <p className="text-gray-600 text-[15px] mb-6 leading-relaxed">
              For any questions, concerns, or requests regarding this Privacy Policy or your personal data,
              please reach out to us through the following contact details:
            </p>
            <div className="bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 bg-blue-800">
                <p className="text-white font-bold text-base">Manoj Steels</p>
                <p className="text-blue-200 text-sm mt-0.5">Official Privacy Contact</p>
              </div>
              <div className="divide-y divide-gray-100">
                {[
                  ['Address', '201, Sathy Aathani Main Road, T N Palayam, Gobi — 638506'],
                  ['Email', 'mailtoabms@gmail.com'],
                  ['Phone', '+91 93644 76444'],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start gap-4 px-6 py-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 w-16 flex-shrink-0 pt-0.5">{label}</span>
                    <span className="text-gray-800 font-medium text-[15px]">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Footer */}
          <div className="text-center border-t border-gray-100 pt-8">
            <p className="text-gray-400 text-xs">
              &copy; {new Date().getFullYear()} Manoj Steels. All rights reserved.
            </p>
            <p className="text-gray-400 text-xs mt-1">
              This Privacy Policy was last updated on {lastUpdated}.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
