
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Collections from "./components/Collections";
import FloralBanner from "./components/FloralBanner";
import FeaturedProducts from "./components/FeaturedProducts";
import WhyChooseUs from "./components/WhyChooseUs";
import OurStory from "./components/OurStory";
import Footer from "./components/Footer";
import './App.css';

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <Collections />
        <FloralBanner />
        <FeaturedProducts />
        <WhyChooseUs />
        <OurStory />
        <Footer />
      </main>
    </>
  );
}

export default App;
