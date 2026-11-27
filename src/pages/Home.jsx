import HeroSlider from "../components/HeroSlider";
import HolidayGift from "../components/HolidayGift";
import InspiredSection from "../components/InspiredSection";
import JournalSection from "../components/JournalSection";
import ProductSection from "../components/ProductSection";
import PromoBanners from "../components/PromoBanners";
import TestimonialSection from "../components/TestimonialSection";

const Home = () => {
    return (
        <div>

            <HeroSlider/>
            <PromoBanners/>
            <ProductSection/>
            <HolidayGift/>
            <TestimonialSection/>
            <JournalSection/>
            <InspiredSection/>
        </div>
    );
};

export default Home;