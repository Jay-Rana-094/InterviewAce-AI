import HeroBanner from "./components/HeroBanner";
import DailyChallenge from "./components/DailyChallenge";
import ProgressCards from "./components/ProgressCards";
import ContinuePractice from "./components/ContinuePractice";
import TopicGrid from "./components/TopicGrid";
// import ProblemTable from "./components/ProblemTable";

const DSAPractice = () => {
    return (
        <div className="space-y-10">

            <HeroBanner />

            <DailyChallenge />

            <TopicGrid />
            
            {/* <ProblemTable /> */}

            <ContinuePractice />

            <ProgressCards />

        </div>
    );
};

export default DSAPractice;