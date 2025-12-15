export interface DummyComponentProps {
    message: string;
}
export const DummyComponentClient: React.FC<DummyComponentProps> = ({ message }) => {
    return <span>{message}</span>
}