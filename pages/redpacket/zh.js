import RedPacket from "../redpacket";

export { getStaticProps } from "../redpacket";

export default function ChineseRedPacket(props) {
  return <RedPacket {...props} shareZh />;
}
