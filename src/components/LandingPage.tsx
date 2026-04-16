import { motion } from 'motion/react';
import { ArrowRight, MapPin, ShieldCheck, Truck, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white py-12 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-6 inline-flex items-center rounded-full bg-green-50 px-3 py-1 text-xs sm:text-sm font-medium text-green-700 ring-1 ring-inset ring-green-600/20"
            >
              Smart Waste Management for Modern Cities
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mb-6 max-w-4xl"
            >
              Clean Cities, <span className="text-green-600">Trackable</span> Results.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mb-10 max-w-2xl text-slate-600"
            >
              EcoTrack connects residents and waste collectors in real-time. Report issues, track collection, and build a cleaner community together.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col gap-4 sm:flex-row w-full sm:w-auto"
            >
              <Button size="lg" className="h-14 sm:h-12 bg-green-600 px-8 text-lg hover:bg-green-700 w-full sm:w-auto font-bold rounded-xl" asChild>
                <Link to="/register">Get Started <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="h-14 sm:h-12 px-8 text-lg w-full sm:w-auto font-bold rounded-xl" asChild>
                <Link to="/about">Learn More</Link>
              </Button>
            </motion.div>
          </div>
        </div>
        
        {/* Background Decoration */}
        <div className="absolute -top-24 -z-10 h-96 w-96 rounded-full bg-green-50 blur-3xl" />
        <div className="absolute -right-24 bottom-0 -z-10 h-96 w-96 rounded-full bg-blue-50 blur-3xl" />
      </section>

      {/* Features Section */}
      <section className="bg-slate-50 py-20">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Everything you need to manage waste</h2>
            <p className="text-slate-600">A complete ecosystem for residents, collectors, and administrators.</p>
          </div>
          
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <MapPin className="h-6 w-6 text-green-600" />,
                title: "Easy Reporting",
                description: "Residents can report garbage issues with GPS location and photos in seconds."
              },
              {
                icon: <Truck className="h-6 w-6 text-green-600" />,
                title: "Smart Dispatch",
                description: "Admins can efficiently assign tasks to the nearest available collectors."
              },
              {
                icon: <ShieldCheck className="h-6 w-6 text-green-600" />,
                title: "Real-time Tracking",
                description: "Monitor the status of every report from pending to completed in real-time."
              },
              {
                icon: <BarChart3 className="h-6 w-6 text-green-600" />,
                title: "Analytics",
                description: "Officers get deep insights into collection performance and compliance."
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="rounded-2xl border bg-white p-8 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50">
                  {feature.icon}
                </div>
                <h3 className="mb-2 text-xl font-bold text-slate-900">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-green-600 py-16 sm:py-20 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-6 text-white">Ready to make your city cleaner?</h2>
          <p className="mb-10 text-lg text-green-50 max-w-xl mx-auto">Join thousands of residents and collectors already using EcoTrack.</p>
          <Button size="lg" variant="secondary" className="h-14 sm:h-12 px-8 text-lg text-green-700 hover:bg-green-50 w-full sm:w-auto font-bold rounded-xl shadow-xl" asChild>
            <Link to="/register">Create Your Account</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
