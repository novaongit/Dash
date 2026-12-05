import React from "react";
import Link from "next/link";
import { MermaidDiagram } from "./MermaidDiagram";
import { LinearRegressionLab } from "./LinearRegressionLab";
import { OverfittingLab } from "./OverfittingLab";

function extractText(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

export const mdxComponents = {
  LinearRegressionLab,
  OverfittingLab,
  a: ({
    href = "",
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    if (href.startsWith("/")) {
      return (
        <Link href={href} {...props}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  },
  pre: ({
    children,
    ...props
  }: React.HTMLAttributes<HTMLPreElement>) => {
    if (
      React.isValidElement<{ className?: string; children?: React.ReactNode }>(
        children
      )
    ) {
      const className = children.props.className ?? "";
      if (className.includes("language-mermaid")) {
        const chart = extractText(children.props.children);
        return <MermaidDiagram chart={chart} />;
      }
    }
    return <pre {...props}>{children}</pre>;
  },
};
