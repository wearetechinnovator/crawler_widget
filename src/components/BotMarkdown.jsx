import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import "./BotMarkdown.css";

// Only interpret plain line breaks. Leave all other HTML escaped by ReactMarkdown.
function remarkLineBreaks() {
    return tree => {
        visit(tree, "html", (node, index, parent) => {
            if (/^<br\s*\/?>$/i.test(node.value)) {
                parent.children[index] = { type: "break" };
            }
        });
    };
}

const plugins = [remarkGfm, remarkLineBreaks];
const components = {
    table({ children }) {
        return (
            <div className="bot-table-scroll" role="region" aria-label="Response table" tabIndex={0}>
                <table>{children}</table>
            </div>
        );
    }
};

export default function BotMarkdown({ children }) {
    return (
        <ReactMarkdown remarkPlugins={plugins} components={components}>
            {children}
        </ReactMarkdown>
    );
}
