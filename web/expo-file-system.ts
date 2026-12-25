/** A photo chosen in the browser is a blob: or data: address, which expo-file-system can't read there. */
export class File {
  constructor(private uri: string) {}

  async arrayBuffer() {
    return (await fetch(this.uri)).arrayBuffer();
  }
}
