/* eslint-disable react/react-in-jsx-scope */
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";


const testimonials=[
    {
        name: "Jagrat",
        avatar: "A",
        title: "Developer",
        description: "This is the best platform I've used!",
    },
    {
        name: "Bhaskar",
        avatar: "A",
        title: "Cybersecurity Enthusiast",
        description: "Better security and no data leaks!",
    },
    {
        name: "Jatin",
        avatar: "A",
        title: "Software Engineer",
        description: "Good use of Libraries and Frameworks!",
    },
    {
        name: "Lavish",
        avatar: "A",
        title: "Diamond Merchant",
        description: "Best UI experience",
    }
]
export const LandingContent = () => {
    return(
        <div className="px-10 pb-20">
            <h2 className="text-center text-4xl text-white font-extrabold mb-10">
                Testimonials
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {testimonials.map((item) =>(
                    <Card key={item.description} className="bg-[#192339] border-none text-white">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-x-2">
                                <div>
                                    <p className="text-lg">{item.name}</p>
                                    <p className="text-zinc-400 text-sm">{item.title}</p>
                                </div>
                            </CardTitle>
                            <CardContent className="pt-4 px-0">
                                {item.description}
                            </CardContent>
                        </CardHeader>
                    </Card>
                ))}
            </div>
        </div>
    )
}