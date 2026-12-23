import { useEffect } from "react";
import Scene from "./three/Scene";
import { initInput } from "./lib/input";
import { Loader, Nav, SideHud } from "./components/Chrome";
import Hero from "./components/Hero";
import About, { Marquee } from "./components/About";
import { Process, WhatIDo } from "./components/WhatIDo";
import Cases from "./components/Cases";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import { Certifications, Education } from "./components/Credentials";
import { Archive, Contact, Footer } from "./components/Contact";

export default function App() {
  useEffect(() => initInput(), []);
  return (
    <>
      {/* one fixed WebGL canvas behind everything; every 3D piece is a transparent <View> window into it */}
      <Scene />
      <Loader />
      <Nav />
      <SideHud />
      <main className="relative overflow-x-clip">
        <Hero />
        <Marquee />
        <About />
        <WhatIDo />
        <Process />
        <Cases />
        <Experience />
        <Skills />
        <Education />
        <Certifications />
        <Archive />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
