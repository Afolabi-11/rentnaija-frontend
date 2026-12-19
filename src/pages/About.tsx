import { Link } from 'react-router-dom'
import {
  Search,
  ShieldCheck,
  Wallet,
  Users,
  ArrowRight,
  Home,
} from 'lucide-react'

function About() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="bg-[#F8F7F2]">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-28">
          <p className="text-green-800 font-semibold text-sm tracking-wider">
            ABOUT RENTNAIJA
          </p>

          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mt-5 max-w-4xl leading-tight">
            Making it easier to find a place to call home.
          </h1>

          <p className="text-gray-600 text-lg md:text-xl leading-relaxed mt-7 max-w-3xl">
            RentNaija is a property discovery platform designed to connect
            people looking for accommodation with landlords and authorised
            property representatives across Nigeria.
          </p>

          <Link
            to="/properties"
            className="inline-flex items-center gap-2 bg-green-900 text-white px-7 py-3.5 rounded-lg font-semibold mt-9 hover:bg-green-800 transition"
          >
            Explore Properties
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Mission, Vision and Values */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-green-800 font-semibold text-sm">
            WHO WE ARE
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-3">
            Our Purpose and Direction
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-14">
          {[
            {
              title: 'Our Mission',
              description:
                'To make finding and renting accommodation simpler, safer and more transparent.',
            },
            {
              title: 'Our Vision',
              description:
                'To become a trusted destination for property discovery across Nigeria.',
            },
            {
              title: 'Our Values',
              description:
                'Trust, transparency, accessibility and a better accommodation experience.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-gray-50 p-8 rounded-2xl border border-gray-100"
            >
              <h3 className="text-xl font-bold text-green-900">
                {item.title}
              </h3>
              <p className="text-gray-600 mt-4 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why RentNaija */}
      <section className="bg-[#F8F7F2] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-green-800 font-semibold text-sm">
              WHY RENTNAIJA
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-3">
              A better way to discover accommodation.
            </h2>

            <p className="text-gray-600 mt-5 leading-relaxed">
              Finding accommodation should not be unnecessarily difficult.
              RentNaija brings property information together to help people
              make more informed rental decisions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {[
              {
                icon: Search,
                title: 'Easy Property Search',
                description:
                  'Explore available properties and narrow your search using location, property type and budget.',
              },
              {
                icon: Wallet,
                title: 'Transparent Costs',
                description:
                  'View advertised rent and disclosed additional fees separately before making a decision.',
              },
              {
                icon: Users,
                title: 'Direct Enquiries',
                description:
                  'Send property enquiries to landlords and authorised property representatives.',
              },
              {
                icon: ShieldCheck,
                title: 'Trust and Clarity',
                description:
                  'Access property and lister information to help you make informed accommodation decisions.',
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.title}
                  className="bg-white p-7 rounded-2xl shadow-sm"
                >
                  <div className="w-12 h-12 bg-green-100 text-green-900 rounded-xl flex items-center justify-center">
                    <Icon size={24} />
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mt-5">
                    {item.title}
                  </h3>

                  <p className="text-gray-600 text-sm leading-relaxed mt-3">
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center">
          <p className="text-green-800 font-semibold text-sm">
            GETTING STARTED
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-3">
            How RentNaija Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-14">
          {[
            {
              number: '01',
              title: 'Explore Properties',
              description:
                'Browse available accommodation and search using your preferred location, property type and budget.',
            },
            {
              number: '02',
              title: 'Compare Your Options',
              description:
                'Review property details, rent amounts, additional fees, amenities and available information.',
            },
            {
              number: '03',
              title: 'Make an Enquiry',
              description:
                'Contact the property lister through RentNaija to express your interest and request more information.',
            },
          ].map((step) => (
            <div key={step.number} className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-green-900 text-white flex items-center justify-center text-xl font-bold">
                {step.number}
              </div>

              <h3 className="text-xl font-bold text-gray-900 mt-6">
                {step.title}
              </h3>

              <p className="text-gray-600 leading-relaxed mt-3">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-green-950">
        <div className="max-w-7xl mx-auto px-6 py-20 text-center">
          <Home size={38} className="text-[#C6AC58] mx-auto" />

          <h2 className="text-3xl md:text-4xl font-bold text-white mt-6">
            Your next home could be closer than you think.
          </h2>

          <p className="text-green-100 mt-5 max-w-2xl mx-auto leading-relaxed">
            Start exploring available properties on RentNaija and take
            the next step towards finding accommodation that suits you.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-9">
            <Link
              to="/properties"
              className="bg-[#C6AC58] text-green-950 px-7 py-3.5 rounded-lg font-semibold hover:bg-[#d7bd6b] transition"
            >
              Find a Property
            </Link>

            <Link
              to="/register"
              className="border border-white text-white px-7 py-3.5 rounded-lg font-semibold hover:bg-white hover:text-green-950 transition"
            >
              Join RentNaija
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
