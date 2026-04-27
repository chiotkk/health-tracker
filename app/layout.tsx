import type {Metadata} from 'next';
import './globals.css';
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import Link from 'next/link';

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: 'My Gut Tracker',
  description: 'AI-assisted food, gut, mood, and nutrition logger',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body suppressHydrationWarning className="bg-[#F4F7F5] text-[#1A1A1A] flex flex-col h-screen overflow-hidden">
        <main className="flex-1 overflow-y-auto pb-20 px-4 md:px-8 max-w-3xl mx-auto w-full">
          {children}
        </main>
        
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E2E8E5] h-20 flex items-center justify-around px-2 z-50 pb-safe">
          <Link href="/" className="flex flex-col gap-1 items-center justify-center w-full h-full text-[#6A7B73] hover:text-[#2D5A43] transition-colors">
             <span className="text-[10px] font-bold uppercase tracking-wider">Today</span>
          </Link>
          <Link href="/meals" className="flex flex-col gap-1 items-center justify-center w-full h-full text-[#6A7B73] hover:text-[#2D5A43] transition-colors">
             <span className="text-[10px] font-bold uppercase tracking-wider">Meals</span>
          </Link>
          <Link href="/symptoms" className="flex flex-col gap-1 items-center justify-center w-full h-full text-[#6A7B73] hover:text-[#2D5A43] transition-colors">
             <span className="text-[10px] font-bold uppercase tracking-wider">Symptoms</span>
          </Link>
          <Link href="/bowel" className="flex flex-col gap-1 items-center justify-center w-full h-full text-[#6A7B73] hover:text-[#2D5A43] transition-colors">
             <span className="text-[10px] font-bold uppercase tracking-wider">Bowel</span>
          </Link>
          <Link href="/insights" className="flex flex-col gap-1 items-center justify-center w-full h-full text-[#6A7B73] hover:text-[#2D5A43] transition-colors">
             <span className="text-[10px] font-bold uppercase tracking-wider">Insights</span>
          </Link>
        </nav>
      </body>
    </html>
  );
}
