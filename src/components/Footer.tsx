
import { Link } from 'react-router-dom'
import { MapPin, ArrowRight } from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-green-950 text-white mt-16">
      <div className="max-w-7xl mx-auto px-6 py-14">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {}
          <div>
            <Link to="/" className="flex items-center gap-2 w-fit">
              <img
                src="/rentnaija-icon.jpeg"
                alt="RentNaija Logo"
                className="h-12 w-12 object-contain rounded-lg"
              />

              <span className="text-2xl font-bold">
                RentNaija
              </span>
            </Link>

            <p className="text-green-100 mt-5 leading-relaxed text-sm">
              Connecting property seekers with landlords and authorised
              property representatives. Discover a better way to find
              accommodation across Nigeria.
            </p>

            <div className="flex items-center gap-2 text-green-200 mt-5 text-sm">
              <MapPin size={17} />
              <span>Connecting homes across Nigeria</span>
            </div>
          </div>

          {}
          <div>
            <h3 className="font-bold text-lg mb-5">
              Explore
            </h3>

            <div className="flex flex-col gap-4 text-green-100 text-sm">
              <Link to="/" className="hover:text-[#C6AC58] transition">
                Home
              </Link>

              <Link to="/properties" className="hover:text-[#C6AC58] transition">
                Find Properties
              </Link>

              <Link to="/about" className="hover:text-[#C6AC58] transition">
                About RentNaija
              </Link>

              <Link to="/privacy" className="hover:text-[#C6AC58] transition">
                Privacy Notice
              </Link>

              <Link to="/terms" className="hover:text-[#C6AC58] transition">
                Terms and Conditions
              </Link>
            </div>
          </div>

          {}
          <div>
            <h3 className="font-bold text-lg mb-5">
              For Property Seekers
            </h3>

            <div className="flex flex-col gap-4 text-green-100 text-sm">
              <Link to="/properties" className="hover:text-[#C6AC58] transition">
                Browse Properties
              </Link>

              <Link to="/register" className="hover:text-[#C6AC58] transition">
                Create an Account
              </Link>

              <Link to="/login" className="hover:text-[#C6AC58] transition">
                Sign In
              </Link>
            </div>
          </div>

          {}
          <div>
            <h3 className="font-bold text-lg mb-5">
              For Property Owners
            </h3>

            <p className="text-green-100 text-sm leading-relaxed">
              Join RentNaija and connect with people searching for
              accommodation.
            </p>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 mt-5 bg-[#C6AC58] text-green-950 px-5 py-3 rounded-lg font-semibold text-sm hover:bg-[#d7bd6b] transition"
            >
              Get Started
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {}
        <div className="border-t border-green-800 mt-12 pt-7 flex flex-col md:flex-row items-center justify-between gap-4 text-green-200 text-sm">
          <p>
            © {new Date().getFullYear()} RentNaija. All rights reserved.
          </p>

          <p>
            Making it easier to find a place to call home.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer