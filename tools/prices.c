/* Reads one day of the TOPS 1.6 feed of the IEX exchange from standard input (a pcap or pcapng file, already unpacked) and prints the last trade of every symbol in regular hours: symbol, price in 1/10000 dollar, time in nanoseconds.
   The file is about 35 GB unpacked, so it is read once and nothing is stored. Used by tools/prices.py.
   Layout: https://www.iex.io/documents/tops-v1-66 and the IEX transport protocol: a 40-byte header, then messages, each behind a 2-byte length. */
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define SLOTS 65536
#define MAX (1u<<20)
typedef struct { char s[8]; int64_t p,was; uint64_t t,wast,id; } Row;
static Row R[SLOTS]; static unsigned char buf[MAX]; static uint64_t trades,packets;
static uint16_t u16(const unsigned char*b){return b[0]|b[1]<<8;}
static uint32_t u32(const unsigned char*b){return b[0]|b[1]<<8|b[2]<<16|(uint32_t)b[3]<<24;}
static uint64_t u64(const unsigned char*b){return u32(b)|(uint64_t)u32(b+4)<<32;}
static int need(unsigned char*b,size_t n){size_t g=fread(b,1,n,stdin);if(g==n)return 1;if(g||ferror(stdin)){fprintf(stderr,"The file ends in the middle.\n");exit(2);}return 0;}
static void must(unsigned char*b,size_t n){if(n&&!need(b,n)){fprintf(stderr,"The file ends in the middle.\n");exit(2);}}
static Row*row(const unsigned char*s){uint64_t h=u64(s)*0x9E3779B97F4A7C15ull;unsigned i=h>>48;for(int k=0;k<SLOTS;k++,i=(i+1)%SLOTS){if(!R[i].s[0])memcpy(R[i].s,s,8);if(!memcmp(R[i].s,s,8))return R+i;}fprintf(stderr,"Too many symbols.\n");exit(3);}
static void message(const unsigned char*m,unsigned n){
  if(n<38||(m[0]!='T'&&m[0]!='B'))return;
  Row*r;uint64_t t=u64(m+2),id=u64(m+30);int64_t p=(int64_t)u64(m+22);
  if(m[0]=='B'){r=row(m+10);if(r->id==id&&r->p){r->p=r->was;r->t=r->wast;r->id=0;}return;}   /* a trade that was cancelled */
  if(m[1]&0x40||p<=0||!u32(m+18))return;                                                      /* 0x40: outside regular hours */
  r=row(m+10);if(t<r->t)return;r->was=r->p;r->wast=r->t;r->p=p;r->t=t;r->id=id;trades++;}
static void packet(const unsigned char*b,unsigned n){
  if(n<14)return;unsigned o=12,e=b[12]<<8|b[13];while(e==0x8100||e==0x88a8){o+=4;if(n<o+2)return;e=b[o]<<8|b[o+1];}
  o+=2;if(e!=0x0800||n<o+20||b[o]>>4!=4||b[o+9]!=17)return;o+=(b[o]&15)*4+8;
  if(n<o+40||b[o]!=1||u16(b+o+2)!=0x8003)return;                                              /* 0x8003: TOPS */
  unsigned len=u16(b+o+12),c=u16(b+o+14),i=o+40,end=i+len;if(end>n){fprintf(stderr,"A packet was cut.\n");exit(2);}packets++;
  while(c--&&i+2<=end){unsigned k=u16(b+i);i+=2;if(i+k>end)break;message(b+i,k);i+=k;}}
int main(void){
  static char io[1<<20];setvbuf(stdin,io,_IOFBF,sizeof io);unsigned char h[28];must(h,4);uint32_t m=u32(h);
  if(m==0xA1B2C3D4u||m==0xA1B23C4Du){must(h,20);while(need(h,16)){uint32_t n=u32(h+8);if(n>MAX){fprintf(stderr,"A packet is too long.\n");return 2;}must(buf,n);packet(buf,n);}}
  else if(m==0x0A0D0D0Au){uint32_t type=m;for(;;){must(h,4);uint32_t n=u32(h);if(n<12||n%4||n>MAX){fprintf(stderr,"A block has a wrong length.\n");return 2;}must(buf,n-8);
    if(type==m&&u32(buf)!=0x1A2B3C4Du){fprintf(stderr,"Unknown byte order.\n");return 2;}
    if(type==6&&n>=32){uint32_t c=u32(buf+12);if(c>n-32){fprintf(stderr,"A packet was cut.\n");return 2;}packet(buf+20,c);}
    if(!need(h,4))break;type=u32(h);}}
  else{fprintf(stderr,"Not a pcap file.\n");return 2;}
  for(int i=0;i<SLOTS;i++)if(R[i].p>0){int k=8;while(k&&R[i].s[k-1]==' ')k--;printf("%.*s %lld %llu\n",k,R[i].s,(long long)R[i].p,(unsigned long long)R[i].t);}
  fprintf(stderr,"%llu packets, %llu trades\n",(unsigned long long)packets,(unsigned long long)trades);return packets?0:2;}
