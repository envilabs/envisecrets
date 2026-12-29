/** A share link in two parts: what reaches us, and the key that never does. */
export default function LinkScene() {
  return <div className="link-scene" aria-hidden="true">
    <div><small>Reaches our server</small><code>share.envisecrets.com<wbr />/s/q3J9xVbT0m</code><p>Which locked box to hand over</p></div>
    <div className="link-key"><small>Stays in the browser</small><code>#Zk8vN2cRq7wLh5YtXe0Pd9</code><p>The key that opens it</p></div>
  </div>;
}
