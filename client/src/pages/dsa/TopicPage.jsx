import { useParams } from "react-router-dom";
import ProblemTable from "./components/ProblemTable";

const TopicPage = () => {
  const { topic } = useParams();

  return (
    <div className="space-y-8">

      <div>

        <h1 className="font-display text-4xl font-bold text-white">
          {decodeURIComponent(topic)}
        </h1>

        <p className="mt-2 text-slate-400">
          Practice the most frequently asked interview questions.
        </p>

      </div>

      <ProblemTable topic={decodeURIComponent(topic)} />

    </div>
  );
};

export default TopicPage;