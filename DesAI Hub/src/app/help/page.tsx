
'use client';

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import Link from "next/link";

const allFaqs = [
  {
    question: "How do I get an AI suggestion?",
    answer: "Simply type your task or question into the search bar at the bottom of the page and press enter. Our AI will suggest the best platform for your needs."
  },
  {
    question: "How do I upgrade my plan?",
    answer: "You can upgrade your plan by visiting the 'Pricing' page and selecting the plan that best fits your needs."
  },
  {
    question: "Can I change my account email?",
    answer: "Yes, you can change your email address in the 'Settings' page under the account section."
  },
  {
    question: "What is DesAI Hub?",
    answer: "DesAI Hub is your central dashboard for discovering and accessing the world's leading AI and developer platforms. We help you navigate, create, and innovate with ease."
  },
  {
      question: "How do I view my suggestion history?",
      answer: "You can see all of your past AI suggestions by navigating to the 'History' page from the user menu in the top-right corner."
  }
];


export default function HelpPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFaqs = allFaqs.filter(faq => 
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">Help & Support</CardTitle>
          <CardDescription>
            Find answers to your questions or get in touch with our support team.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Search for help</h2>
            <div className="flex gap-2">
              <Input 
                placeholder="Type to filter FAQs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Frequently Asked Questions</h2>
            <Accordion type="single" collapsible className="w-full">
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq, index) => (
                  <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                    <AccordionContent>{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No matching FAQs found.</p>
              )}
            </Accordion>
          </div>

           <div>
              <h2 className="text-xl font-semibold">Contact Us</h2>
              <p className="text-muted-foreground">
                Still need help? Reach out to our support team at <Link href="mailto:support@desaihub.com" className="text-primary underline">support@desaihub.com</Link>.
              </p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
