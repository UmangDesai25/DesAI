
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Link from "next/link";

const faqs = [
    {
        question: "What is DesAI Hub?",
        answer: "DesAI Hub is your central dashboard for discovering and accessing the world's leading AI and developer platforms. We help you navigate, create, and innovate with ease by providing quick links and AI-powered suggestions."
    },
    {
        question: "How does the AI platform suggestion work?",
        answer: "Our AI analyzes the task you describe in the search bar. Based on the complexity, required capabilities, and context of your prompt, it recommends the most suitable platform like Gemini, ChatGPT, Claude, and more."
    },
    {
        question: "Is there a free plan available?",
        answer: "Yes! We offer a Free plan that provides access to all platform links and standard AI suggestions. For more advanced features, you can upgrade to our Pro or Extreme Plus plans."
    },
    {
        question: "How do I add a new platform to the grid?",
        answer: "Currently, the platforms on the grid are curated by our team. However, we are working on a feature to allow users to customize their dashboard. Stay tuned!"
    },
    {
        question: "Can I use DesAI Hub for my team?",
        answer: "Absolutely. Our 'Extreme Plus' plan is designed for power users and teams, offering collaboration features, API access, and a dedicated support channel."
    },
    {
        question: "How is my data handled?",
        answer: "We prioritize your privacy. Prompts are used for the sole purpose of generating suggestions and are not stored long-term or used for training models without your explicit consent. Please refer to our Privacy Policy for more details."
    }
]


export default function FaqPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Frequently Asked Questions</CardTitle>
          <CardDescription>
            Find answers to common questions about DesAI Hub.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
                 <AccordionItem value={`item-${index+1}`} key={index}>
                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                    <AccordionContent>
                        {faq.answer}
                    </AccordionContent>
                </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
        <CardFooter className="flex-col items-center justify-center space-y-2 pt-4 border-t">
            <h3 className="font-semibold">Still have questions?</h3>
            <p className="text-muted-foreground text-center">
                If you can&apos;t find the answer you&apos;re looking for, please don&apos;t hesitate to <Link href="mailto:support@desaihub.com" className="text-primary underline">contact our support team</Link>.
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
