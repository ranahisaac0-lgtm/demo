import { motion } from 'motion/react';
import { Shield, Leaf, Users, Globe } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <div className="mx-auto max-w-3xl text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl"
        >
          Our Mission for a <span className="text-green-600">Greener</span> Future
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12 text-lg text-muted-foreground"
        >
          EcoTrack was founded on the belief that technology can solve one of our most pressing urban challenges: waste management. We aim to create a seamless connection between citizens and city services.
        </motion.p>
      </div>

      <div className="grid gap-12 md:grid-cols-2">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
            <Leaf size={24} />
          </div>
          <h2 className="text-2xl font-bold">Sustainability First</h2>
          <p className="text-muted-foreground">
            We prioritize environmental impact in everything we do. By optimizing collection routes and reducing illegal dumping, we help cities lower their carbon footprint.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <Users size={24} />
          </div>
          <h2 className="text-2xl font-bold">Community Driven</h2>
          <p className="text-muted-foreground">
            EcoTrack empowers residents to take ownership of their neighborhoods. A cleaner city starts with a single report from a concerned citizen.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
            <Shield size={24} />
          </div>
          <h2 className="text-2xl font-bold">Transparency & Trust</h2>
          <p className="text-muted-foreground">
            No more wondering when the trash will be picked up. Our real-time tracking system ensures accountability for collectors and peace of mind for residents.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <Globe size={24} />
          </div>
          <h2 className="text-2xl font-bold">Scalable Solutions</h2>
          <p className="text-muted-foreground">
            From small towns to mega-cities, EcoTrack is designed to scale. Our platform can handle thousands of reports and hundreds of collectors simultaneously.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
