import { useState } from 'react'
import { Accordion, AccordionItem, Tab, TabList, TabPanel, Tabs } from './tabs'
import './demo.css'

const Stat = ({ label, value }) => (
  <div className="stat">
    <span className="stat-label">{label}</span>
    <span className="stat-value">{value}</span>
  </div>
)

export default function App() {
  const [plan, setPlan] = useState('monthly')

  return (
    <main className="page">
      <header className="top">
        <span className="mark">plugkit / tabs and accordion</span>
      </header>

      <section className="intro">
        <h1>Tabs and accordion, with a keyboard in mind.</h1>
        <p>An indicator that glides, arrow keys that work, and panels that open smoothly.</p>
      </section>

      <section className="panel">
        <h2>Tabs, line</h2>
        <p className="hint">Arrow keys, Home and End move between tabs. The disabled one is skipped.</p>
        <Tabs defaultValue="overview">
          <TabList label="Project sections">
            <Tab value="overview">Overview</Tab>
            <Tab value="activity">Activity</Tab>
            <Tab value="members">Members</Tab>
            <Tab value="billing" disabled>Billing</Tab>
            <Tab value="settings">Settings</Tab>
          </TabList>
          <TabPanel value="overview">
            <div className="stats">
              <Stat label="Open tasks" value="24" />
              <Stat label="Done this week" value="61" />
              <Stat label="Members" value="8" />
            </div>
          </TabPanel>
          <TabPanel value="activity">
            <ul className="log">
              <li><span>Asha closed</span> Fix login redirect <time>2h ago</time></li>
              <li><span>Ravi opened</span> Update pricing page <time>5h ago</time></li>
              <li><span>Meera commented on</span> Export to CSV <time>Yesterday</time></li>
            </ul>
          </TabPanel>
          <TabPanel value="members"><p className="copy">Eight people have access. Owners can invite more from here.</p></TabPanel>
          <TabPanel value="settings"><p className="copy">Name, visibility and notifications for this project.</p></TabPanel>
        </Tabs>
      </section>

      <section className="panel">
        <h2>Tabs, pill</h2>
        <p className="hint">Controlled from outside. Current value: <b data-testid="plan">{plan}</b></p>
        <Tabs value={plan} onValueChange={setPlan}>
          <TabList label="Billing period" variant="pill">
            <Tab value="monthly">Monthly</Tab>
            <Tab value="yearly">Yearly</Tab>
            <Tab value="team">Team</Tab>
          </TabList>
          <TabPanel value="monthly"><p className="copy">Pay as you go. Cancel whenever you like.</p></TabPanel>
          <TabPanel value="yearly"><p className="copy">Two months free when paid for the year.</p></TabPanel>
          <TabPanel value="team"><p className="copy">Shared seats, one invoice.</p></TabPanel>
        </Tabs>
      </section>

      <section className="panel">
        <h2>Tabs, vertical and manual</h2>
        <p className="hint">Arrow keys move focus. Press Enter or Space to open.</p>
        <Tabs defaultValue="account" orientation="vertical" activation="manual">
          <TabList label="Settings">
            <Tab value="account">Account</Tab>
            <Tab value="security">Security</Tab>
            <Tab value="alerts">Alerts</Tab>
          </TabList>
          <TabPanel value="account"><p className="copy">Your name, email and photo.</p></TabPanel>
          <TabPanel value="security"><p className="copy">Password, devices and two-step sign in.</p></TabPanel>
          <TabPanel value="alerts"><p className="copy">Choose what is worth an email.</p></TabPanel>
        </Tabs>
      </section>

      <section className="panel">
        <h2>Accordion, one open at a time</h2>
        <Accordion type="single" defaultValue="export">
          <AccordionItem value="export" title="Can I export my data?">
            Yes. Every table has an export button that gives you a CSV, and the full archive is under Settings.
          </AccordionItem>
          <AccordionItem value="cancel" title="How do I cancel?">
            Open Billing and choose Cancel plan. Your data stays for 30 days in case you change your mind.
          </AccordionItem>
          <AccordionItem value="seats" title="Can I add people later?">
            Any time. New seats are charged for the days that are left in the period.
          </AccordionItem>
          <AccordionItem value="enterprise" title="Single sign-on" disabled>
            Available on the Team plan.
          </AccordionItem>
        </Accordion>
      </section>

      <section className="panel">
        <h2>Accordion, many open</h2>
        <Accordion type="multiple" defaultValue={['a']}>
          <AccordionItem value="a" title="What is included">A project board, a calendar and shared files.</AccordionItem>
          <AccordionItem value="b" title="What is not">Time tracking and invoicing are separate add-ons.</AccordionItem>
          <AccordionItem value="c" title="Where the data lives">In the region you pick when you create the workspace.</AccordionItem>
        </Accordion>
      </section>
    </main>
  )
}
