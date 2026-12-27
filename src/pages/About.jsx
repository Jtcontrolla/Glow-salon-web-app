import PageHeader from '../components/PageHeader'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import { ArrowRight, Heart, Shield, Sparkle, Scissors } from '../components/Icons'

const values = [
  { icon: Heart, title: 'Warmth', text: 'Every client is welcomed like a friend, whether it is your first visit or your fiftieth.' },
  { icon: Sparkle, title: 'Excellence', text: 'We keep learning new techniques and trends so your look is always current and well done.' },
  { icon: Shield, title: 'Hygiene', text: 'Clean tools, fresh towels and a tidy space for every single appointment.' },
  { icon: Scissors, title: 'Honesty', text: 'Clear prices and real advice about what will work for your hair and skin.' },
]

const team = [
  { name: 'Ifeoma', role: 'Founder & Lead Stylist', image: '/images/team.jpg' },
  { name: 'Tolu', role: 'Braids & Wig Specialist', image: '/images/braids-woman.jpg' },
  { name: 'Amaka', role: 'Makeup Artist', image: '/images/makeup-portrait.jpg' },
  { name: 'Zainab', role: 'Nail Technician', image: '/images/nails.jpg' },
]

export default function About() {
  return (
    <>
      <PageHeader
        eyebrow="About Glow Salon"
        title="Where beauty meets expertise"
        intro="A Lagos hair and beauty studio built on skill, care and a little bit of magic."
        image="/images/interior.jpg"
      />

      <Reveal className="section">
        <div className="container story-grid">
          <div className="story-img">
            <img src="/images/stylist-bw.jpg" alt="A Glow Salon stylist at work" loading="lazy" />
          </div>
          <div className="story-copy">
            <p className="eyebrow">Our story</p>
            <h2>Started with one chair and <em>a big dream</em></h2>
            <p>
              Glow Salon began with a simple idea: everyone in Lagos deserves a salon where they feel
              seen, relaxed and beautifully cared for. What started as one chair and a love for braiding
              has grown into a full studio for hair, makeup and nails.
            </p>
            <p>
              Today our small, friendly team looks after students, busy professionals, brides and beauty
              lovers. We listen first, recommend honestly and take our time, because great results are
              never rushed.
            </p>
            <div className="mission">
              <h3>Our mission</h3>
              <p>To help every client leave looking confident and feeling their best, at a fair price.</p>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="section section-cream">
        <div className="container center-head">
          <p className="eyebrow">What we stand for</p>
          <h2>Our <em>values</em></h2>
        </div>
        <div className="container card-grid card-grid-4">
          {values.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="article" className="reason-card" key={title} delay={i * 100}>
              <span className="icon-circle icon-circle-lg"><Icon /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </Reveal>

      <Reveal className="section">
        <div className="container center-head">
          <p className="eyebrow">The team</p>
          <h2>Meet the <em>hands</em> behind the glow</h2>
          <p className="center-intro">A close-knit team of stylists and artists who love what they do.</p>
        </div>
        <div className="container card-grid card-grid-4">
          {team.map((m, i) => (
            <Reveal as="article" className="team-card" key={m.name} delay={i * 100}>
              <div className="team-img"><img src={m.image} alt={`${m.name}, ${m.role}`} loading="lazy" /></div>
              <h3>{m.name}</h3>
              <p>{m.role}</p>
            </Reveal>
          ))}
        </div>
      </Reveal>

      <Reveal className="section section-cream">
        <div className="container center-head">
          <p className="eyebrow">Our approach</p>
          <h2>Customer service, <em>the Glow way</em></h2>
          <p className="center-intro">
            We start every appointment with a quick chat about what you want, explain what we will do and
            what it will cost, and check in along the way. If something is not right, we fix it.
          </p>
        </div>
      </Reveal>

      <Reveal className="cta-band">
        <div className="container cta-inner">
          <div>
            <p className="eyebrow">Come meet us</p>
            <h2>Your next look <em>starts here</em></h2>
          </div>
          <Button to="/book-appointment" variant="light">Book Appointment <ArrowRight /></Button>
        </div>
      </Reveal>
    </>
  )
}
