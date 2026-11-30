import axios from "axios";
import { headers } from "next/headers";
import meta_json from "./meta_json.json";
// import { h1_json_data } from "./h1_tag_data";

// const pathname = localStorage.getItem('pathname');

const removeParams = (url) => {
  if (url) {
    const u = new URL(url);
    return `${u.origin}${u.pathname}`;
  }
  else {
    return '';
  }
};

export const get_meta_data = async (type, slug, home_page, no_api) => {

  try {

    const headersList = await headers();
    const fullUrl = headersList.get('x-url')?.includes('https://localhost:3000') ? headersList.get('x-url').replace('https://localhost:3000/', process.env.HOME_URL) : headersList.get('x-url')?.includes('http://localhost:3000') ? headersList.get('x-url').replace('http://localhost:3000/', process.env.HOME_URL) : headersList.get('x-url');
//  console.warn({fullUrl});
 
 
    if (no_api) {
      return {
        title: meta_json[type].meta_title,
        description: meta_json[type].meta_description,
        // h1_tag: h1_json_data[removeParams(fullUrl)] || meta_json[type].h1_tag,
        h1_tag: meta_json[type].h1_tag,
        alternates: {
          canonical: fullUrl || process.env.HOME_URL
        },
        robots: "index, follow",
        other: {
          "title": meta_json[type].meta_title
        }
      }
    }
    else {
      const res = await axios.post(process.env.BASE_URL + "api/v1/meta-details", { type, slug }, {
        headers: {
          "Content-Type": 'application/json',
          'api-key': process.env.X_API_KEY
        }
      });
      const res_data = res;

      // console.warn(headersList);
      // res_data.data.data.h1_tag = h1_json_data[removeParams(fullUrl)] || res_data.data.data.h1_tag;

      res_data.data.data.alternates = {
        canonical: fullUrl || process.env.HOME_URL
      };

      res_data.data.data.robots = "index, follow";
      res_data.data.data.other = {
        "title": res_data.data.data.title
      };
      if (home_page) {
        res_data.data.data.title = "Ada Designer Chikan Studio | Lucknowi Chikankari Clothing";
      }
      console.warn(res_data);

      return res_data;
    }
  } catch (error) {
    return error;
  }

};