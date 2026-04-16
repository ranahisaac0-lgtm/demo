import { Trash2, Github, Twitter, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-slate-50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white">
                <Trash2 size={20} />
              </div>
              <span className="text-xl font-bold tracking-tight text-green-700">EcoTrack</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Making waste management efficient, transparent, and sustainable for everyone.
            </p>
          </div>
          
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Platform</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-green-600">How it works</a></li>
              <li><a href="#" className="hover:text-green-600">For Residents</a></li>
              <li><a href="#" className="hover:text-green-600">For Collectors</a></li>
              <li><a href="#" className="hover:text-green-600">For Admin</a></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Company</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-green-600">About Us</a></li>
              <li><a href="#" className="hover:text-green-600">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-green-600">Terms of Service</a></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Connect</h3>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-green-600"><Twitter size={20} /></a>
              <a href="#" className="text-muted-foreground hover:text-green-600"><Github size={20} /></a>
              <a href="#" className="text-muted-foreground hover:text-green-600"><Mail size={20} /></a>
            </div>
          </div>
        </div>
        
        <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} EcoTrack. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
