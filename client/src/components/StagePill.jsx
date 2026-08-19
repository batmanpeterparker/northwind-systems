/* A component is just a function that returns markup.
   Capitalised name is required — that's how React tells your
   components apart from plain HTML tags. */
export default function StagePill({ stage }) {
  return <span className={'nw-pill nw-pill-' + stage.toLowerCase()}>{stage}</span>;
}
