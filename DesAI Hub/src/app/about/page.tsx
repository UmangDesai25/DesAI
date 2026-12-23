
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
        <div className="flex justify-center mb-8">
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 160 50"
                className="h-20 w-auto"
            >
                <defs>
                    <linearGradient id="logoGradient" x1="0%" y1="50%" x2="100%" y2="50%">
                        <stop offset="0%" stopColor="#2563eb" />
                        <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                </defs>
                <text
                    x="50%"
                    y="25"
                    fontFamily="Arial, Helvetica, sans-serif"
                    fontSize="28"
                    fontWeight="bold"
                    fill="url(#logoGradient)"
                    textAnchor="middle"
                >
                    DesAI
                </text>
                <text
                    x="50%"
                    y="42"
                    fontFamily="Arial, Helvetica, sans-serif"
                    fontSize="8"
                    fill="hsl(var(--foreground))"
                    textAnchor="middle"
                >
                    we making developers
                </text>
            </svg>
        </div>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">About DesAI Hub</CardTitle>
          <CardDescription>
            Your central dashboard for the world's leading AI and developer platforms.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-lg text-foreground/80 space-y-4">
            <p>
                At DesAI Hub, our mission is to empower developers and innovators by simplifying access to the vast ecosystem of artificial intelligence and development tools. We believe that the future is built by creators, and we're here to provide the launchpad for your next great idea.
            </p>
            <p>
                Born from the idea that navigating the rapidly growing world of AI should be exciting, not overwhelming, DesAI Hub was created to be a central, streamlined dashboard. Our AI-powered suggestion engine helps you cut through the noise, recommending the perfect platform for any task—whether you're drafting code, designing visuals, or analyzing data.
            </p>
            <p>
                We are committed to fostering a community of builders. With DesAI Hub, you can navigate, create, and innovate with ease. Thank you for being a part of our journey.
            </p>
        </CardContent>
        <CardFooter className="justify-center">
            <p className="text-muted-foreground">
                Questions or feedback? Contact us at: <a href="mailto:umangd2511@gmail.com" className="text-primary underline">umangd2511@gmail.com</a>.
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
