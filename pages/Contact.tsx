
import React from 'react';
import { Mail, Phone, MapPin, Building2 } from 'lucide-react';

const Contact = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="text-center mb-20">
        <h1 className="text-5xl font-black text-primary tracking-tighter uppercase mb-4">Contact Us</h1>
        <p className="text-gray-500 max-w-lg mx-auto">
          Need assistance with an archive piece? Contact our dedicated support team or visit our registered office.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        {/* Contact Details Card */}
        <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-100">
            <h2 className="text-xl font-black uppercase tracking-widest text-slate-400 mb-8">Merchant Details</h2>
            
            <div className="space-y-8">
                <div className="flex items-start gap-4">
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-accent">
                        <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 mb-1">Legal Entity Name</h3>
                        <p className="text-slate-600 font-mono text-sm">NIKHIL VALASA</p>
                    </div>
                </div>

                <div className="flex items-start gap-4">
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-accent">
                        <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 mb-1">Registered & Operational Address</h3>
                        <p className="text-slate-600 text-sm leading-relaxed max-w-xs">
                           Do: 5-385 MG St, Chittoor,<br/>
                           ANDHRA PRADESH, 517644
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-4">
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-accent">
                        <Phone className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 mb-1">Telephone</h3>
                        <a href="tel:7416516537" className="text-slate-600 font-mono text-sm hover:text-accent transition">7416516537</a>
                    </div>
                </div>

                <div className="flex items-start gap-4">
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-accent">
                        <Mail className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 mb-1">Email Support</h3>
                        <a href="mailto:valasanikhil9@gmail.com" className="text-slate-600 font-mono text-sm hover:text-accent transition">valasanikhil9@gmail.com</a>
                    </div>
                </div>
            </div>
        </div>

        {/* Map Placeholder or Decorative Element */}
        <div className="bg-primary text-white p-10 rounded-[3rem] min-h-[500px] flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 rounded-full blur-[80px]"></div>
             <div className="relative z-10">
                <h3 className="text-3xl font-black uppercase tracking-tighter mb-4">Customer Care <br/><span className="text-accent italic">Promise.</span></h3>
                <p className="text-gray-400 leading-relaxed mb-8">
                    We aim to respond to all archive inquiries within 24 hours. For urgent delivery issues regarding premium items, please use the telephone support line.
                </p>
                <div className="inline-block border border-white/20 px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest">
                    Response Time: &lt; 24 Hrs
                </div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
