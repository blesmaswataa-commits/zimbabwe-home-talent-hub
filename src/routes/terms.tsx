import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Prose, meta } from "@/components/site/page";

export const Route = createFileRoute("/terms")({
  head: () => meta("Terms of Use — HomeStaff Zimbabwe", "Terms for worker profiles, vacancies, property, accommodation, marketplace items and home services."),
  component: () => (
    <>
      <PageHeader title="Terms of Use">Last updated: 9 December 2026</PageHeader>
      <Prose>
        <h2>1. Our role</h2>
        <p>HomeStaff Zimbabwe provides an online marketplace where users can discover workers, vacancies, property, accommodation, household goods and home-service providers. Unless a separate written agreement says otherwise, HomeStaff is a platform operator and is not the employer, estate agent, property owner, accommodation operator, product seller or service provider. Users enter into any hiring, sale, rental, booking or service agreement directly with one another.</p>
        <h2>2. Accounts and accurate information</h2>
        <p>You must provide accurate information, keep your login details private and use only photographs and documents you are authorised to share. You must not impersonate another person, misrepresent ownership or authority, upload unlawful content, harass users, manipulate reviews or submit fraudulent payment references. You are responsible for activity carried out through your account.</p>
        <h2>3. Worker profiles and vacancies</h2>
        <p>Worker profiles and employer vacancies are reviewed before publication. A review is a content moderation step only; it does not mean that HomeStaff has independently verified identity, qualifications, criminal history, references, employment history, vacancy authenticity or an employer's ability to pay. Workers and employers must independently check identity, references, duties, working hours, pay and applicable employment requirements. Interview requests are enquiries, not confirmed appointments. HomeStaff does not guarantee employment.</p>
        <h2>4. Property and accommodation listings</h2>
        <p>Anyone submitting a property listing must be its owner or have valid authority to advertise it. Advertisers must accurately describe the property, price, location, availability and material conditions. Prospective buyers and tenants must independently verify ownership, title, authority to lease or sell, property condition, deposits and contract terms before paying or signing. Accommodation providers must accurately describe facilities, availability, guest limits, prices, check-in and cancellation conditions. A HomeStaff review is not a property-title check, inspection, booking confirmation or guarantee of accommodation quality.</p>
        <h2>5. Buy &amp; Sell and home services</h2>
        <p>Sellers must have the right to sell listed goods and must accurately describe their condition, price and availability. Buyers should inspect goods and agree on safe collection and payment arrangements before completing a transaction. Service providers must accurately describe their skills, licences where legally required, service area, scope and price. Customers should agree in writing on the work, materials, timing, quotation, deposits and completion terms before work begins. HomeStaff does not take possession of goods or supervise work performed by users.</p>
        <h2>6. Reviews, reports and moderation</h2>
        <p>Do not post false, abusive, discriminatory or misleading reviews or listings. Use the available reporting tools to raise concerns. HomeStaff may request further information, restrict visibility, reject, suspend or remove content or accounts where reasonably necessary for safety, legal compliance or platform integrity. A profile marked as reviewed is not identity-checked unless a separate, clearly described verification process has been completed.</p>
        <h2>7. Free listings, promotions and payments</h2>
        <p>Basic account access and standard listings may be offered free of charge. Optional paid promotions, subscription features, their prices, duration and eligibility are described on the <Link to="/pricing" className="text-primary underline">Pricing page</Link> and in the order shown before payment. An order or submitted payment reference does not itself activate a promotion. HomeStaff activates paid visibility only after an administrator confirms receipt of the payment. Do not send an EcoCash PIN, password or verification code. Use only payment instructions displayed in your authenticated account and contact HomeStaff if a payment is missing or duplicated. Any refund is reviewed manually and handled in accordance with applicable law and the terms shown at purchase.</p>
        <h2>8. Safety and off-platform transactions</h2>
        <p>Meet in safe public places where appropriate, verify the other party and avoid sending deposits to unverified recipients. Never pay an unknown person merely to attend a job interview or secure employment. For property, accommodation, goods and services, independently verify the counterparty and transaction before transferring money. HomeStaff is not an emergency service; contact the relevant local emergency services if someone is in immediate danger.</p>
        <h2>9. Privacy and private documents</h2>
        <p>Our <Link to="/privacy" className="text-primary underline">Privacy Policy</Link> explains how personal information and uploaded files are handled. Do not publish passwords, financial credentials or sensitive identity documents in public listing descriptions. Keep private account and management links secure and report suspected unauthorised access.</p>
        <h2>10. Availability, liability and changes</h2>
        <p>We may update, suspend or discontinue parts of the platform for maintenance, security or operational reasons. To the extent permitted by law, HomeStaff is not responsible for the independent conduct, representations, goods, services, property, accommodation or agreements of users. Nothing in these terms excludes rights or liabilities that cannot legally be excluded. We may update these terms and will publish the latest version on this page.</p>
        <h2>11. Contact and disputes</h2>
        <p>For corrections, complaints, disputes or safety reports, contact our team through the <Link to="/contact" className="text-primary underline">contact page</Link>.</p>
      </Prose>
    </>
  ),
});
